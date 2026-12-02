import type {
  AdminRegisterRequest,
  ApiErrorResponse,
  AuthResponse,
  CheckoutRequest,
  LoginRequest,
  OrderItemResponse,
  OrderResponse,
  ProductRequest,
  ProductResponse,
  StoreRequest,
  StoreResponse,
  StudentRegisterRequest,
  UpdateOrderStatusRequest,
  UserResponse,
} from '../types';
import { toSlug } from './format';
import {
  INITIAL_MOCK_ORDERS,
  INITIAL_MOCK_PRODUCTS,
  INITIAL_MOCK_STORES,
  INITIAL_MOCK_USERS,
} from './mockData';
import {
  clearAuthStorage,
  getStoredApiMode,
  getStoredToken,
  getStoredUser,
} from './storage';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1';

export class ApiError extends Error {
  readonly status: number;
  readonly error: string;
  readonly fieldErrors: Record<string, string> | null;
  readonly timestamp: string;

  constructor(payload: ApiErrorResponse) {
    super(payload.message || payload.error || 'Request failed');
    this.name = 'ApiError';
    this.status = payload.status;
    this.error = payload.error;
    this.fieldErrors = payload.fieldErrors;
    this.timestamp = payload.timestamp;
  }
}

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): void {
  onUnauthorized = handler;
}

// --- Stateful Preview Database (only used when ApiMode === 'preview') ---
const previewDb = {
  users: [...INITIAL_MOCK_USERS],
  stores: [...INITIAL_MOCK_STORES],
  products: [...INITIAL_MOCK_PRODUCTS],
  orders: [...INITIAL_MOCK_ORDERS],
  nextId: 5000,
};

function nextId(): number {
  previewDb.nextId += 1;
  return previewDb.nextId;
}

function makeMockError(
  status: number,
  error: string,
  message: string,
  fieldErrors: Record<string, string> | null = null,
): ApiError {
  return new ApiError({
    status,
    error,
    message,
    fieldErrors,
    timestamp: new Date().toISOString(),
  });
}

function isPreviewMode(): boolean {
  return getStoredApiMode() === 'preview';
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = false, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!reqHeaders.has('Content-Type') && rest.body) {
    reqHeaders.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      reqHeaders.set('Authorization', `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: reqHeaders,
    });
  } catch {
    throw makeMockError(
      0,
      'Network Error',
      `Unable to reach Hebron Mall API at ${API_BASE_URL}. Make sure the backend server is running or switch to Preview Mode.`,
    );
  }

  if (response.status === 401) {
    clearAuthStorage();
    onUnauthorized?.();
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const body = isJson ? await response.json() : null;

  if (!response.ok) {
    if (body && typeof body === 'object' && 'status' in body) {
      throw new ApiError(body as ApiErrorResponse);
    }
    throw makeMockError(
      response.status,
      response.statusText || 'Request Error',
      `Request failed with status ${response.status}`,
    );
  }

  return body as T;
}

/** Decode JWT claims safely without external dependencies. */
export function parseJwtClaims(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export const apiService = {
  // ==========================================
  // A. Authentication & Users
  // ==========================================
  async login(payload: LoginRequest): Promise<AuthResponse> {
    if (isPreviewMode()) {
      const email = payload.email.trim().toLowerCase();
      const user = previewDb.users.find((u) => u.email.toLowerCase() === email);
      if (!user || payload.password.length < 4) {
        throw makeMockError(401, 'Unauthorized', 'Invalid email or password.');
      }
      const encodedPayload = btoa(
        JSON.stringify({ sub: user.email, userId: user.id, role: user.role }),
      );
      return {
        token: `preview-jwt.${encodedPayload}.sig`,
        email: user.email,
      };
    }
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async registerStudent(payload: StudentRegisterRequest): Promise<UserResponse> {
    if (isPreviewMode()) {
      const fieldErrors: Record<string, string> = {};
      if (!payload.fullName.trim()) fieldErrors.fullName = 'Full name is required';
      if (!payload.email.includes('@')) fieldErrors.email = 'Valid email is required';
      if (payload.password.length < 8) {
        fieldErrors.password = 'Password must be at least 8 characters';
      }
      if (!payload.matricNumber.trim()) {
        fieldErrors.matricNumber = 'Matric number is required';
      }
      if (Object.keys(fieldErrors).length > 0) {
        throw makeMockError(400, 'Validation Failed', 'Please fix the highlighted fields.', fieldErrors);
      }
      const duplicate = previewDb.users.find(
        (u) =>
          u.email.toLowerCase() === payload.email.toLowerCase() ||
          u.matricNumber?.toLowerCase() === payload.matricNumber.toLowerCase(),
      );
      if (duplicate) {
        throw makeMockError(409, 'Conflict', 'Email or matric number already exists.');
      }
      const now = new Date().toISOString();
      const created: UserResponse = {
        id: nextId(),
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        role: 'STUDENT',
        matricNumber: payload.matricNumber.trim().toUpperCase(),
        createdAt: now,
        updatedAt: now,
      };
      previewDb.users.push(created);
      return created;
    }
    return request<UserResponse>('/users/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async registerAdmin(payload: AdminRegisterRequest): Promise<UserResponse> {
    if (isPreviewMode()) {
      const fieldErrors: Record<string, string> = {};
      if (!payload.fullName.trim()) fieldErrors.fullName = 'Full name is required';
      if (!payload.email.includes('@')) fieldErrors.email = 'Valid email is required';
      if (payload.password.length < 8) {
        fieldErrors.password = 'Password must be at least 8 characters';
      }
      if (Object.keys(fieldErrors).length > 0) {
        throw makeMockError(400, 'Validation Failed', 'Please fix the highlighted fields.', fieldErrors);
      }
      if (previewDb.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
        throw makeMockError(409, 'Conflict', 'An account with this email already exists.');
      }
      const now = new Date().toISOString();
      const created: UserResponse = {
        id: nextId(),
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        role: 'ADMINISTRATOR',
        matricNumber: null,
        createdAt: now,
        updatedAt: now,
      };
      previewDb.users.push(created);
      return created;
    }
    return request<UserResponse>('/users/admins', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getStudents(): Promise<UserResponse[]> {
    if (isPreviewMode()) {
      return previewDb.users.filter((u) => u.role === 'STUDENT');
    }
    return request<UserResponse[]>('/users/students', { auth: true });
  },

  async getAdmins(): Promise<UserResponse[]> {
    if (isPreviewMode()) {
      return previewDb.users.filter((u) => u.role === 'ADMINISTRATOR');
    }
    return request<UserResponse[]>('/users/admins', { auth: true });
  },

  async getUserById(id: number): Promise<UserResponse> {
    if (isPreviewMode()) {
      const found = previewDb.users.find((u) => u.id === id);
      if (!found) throw makeMockError(404, 'Not Found', `User ${id} not found.`);
      return found;
    }
    return request<UserResponse>(`/users/${id}`, { auth: true });
  },

  // ==========================================
  // B. Stores
  // ==========================================
  async getStores(): Promise<StoreResponse[]> {
    if (isPreviewMode()) {
      return [...previewDb.stores];
    }
    return request<StoreResponse[]>('/stores');
  },

  async getStoreById(id: number): Promise<StoreResponse> {
    if (isPreviewMode()) {
      const found = previewDb.stores.find((s) => s.id === id);
      if (!found) throw makeMockError(404, 'Not Found', `Store ${id} not found.`);
      return found;
    }
    return request<StoreResponse>(`/stores/${id}`);
  },

  async getStoreBySlug(slug: string): Promise<StoreResponse> {
    if (isPreviewMode()) {
      const found = previewDb.stores.find((s) => s.slug === slug);
      if (!found) throw makeMockError(404, 'Not Found', `Store "${slug}" not found.`);
      return found;
    }
    return request<StoreResponse>(`/stores/slug/${encodeURIComponent(slug)}`);
  },

  async createStore(payload: StoreRequest): Promise<StoreResponse> {
    if (isPreviewMode()) {
      const now = new Date().toISOString();
      const created: StoreResponse = {
        id: nextId(),
        name: payload.name.trim(),
        slug: payload.slug?.trim() || toSlug(payload.name),
        description: payload.description?.trim() || null,
        address: payload.address.trim(),
        city: payload.city?.trim() || null,
        phoneNumber: payload.phoneNumber?.trim() || null,
        active: payload.active ?? true,
        createdAt: now,
        updatedAt: now,
      };
      previewDb.stores.unshift(created);
      return created;
    }
    return request<StoreResponse>('/stores', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async updateStore(id: number, payload: StoreRequest): Promise<StoreResponse> {
    if (isPreviewMode()) {
      const idx = previewDb.stores.findIndex((s) => s.id === id);
      if (idx === -1) throw makeMockError(404, 'Not Found', `Store ${id} not found.`);
      const existing = previewDb.stores[idx];
      const updated: StoreResponse = {
        ...existing,
        name: payload.name.trim(),
        slug: payload.slug?.trim() || existing.slug,
        description: payload.description?.trim() ?? existing.description,
        address: payload.address.trim(),
        city: payload.city?.trim() ?? existing.city,
        phoneNumber: payload.phoneNumber?.trim() ?? existing.phoneNumber,
        active: payload.active ?? existing.active,
        updatedAt: new Date().toISOString(),
      };
      previewDb.stores[idx] = updated;
      previewDb.products = previewDb.products.map((p) =>
        p.storeId === id ? { ...p, storeName: updated.name } : p,
      );
      return updated;
    }
    return request<StoreResponse>(`/stores/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async deleteStore(id: number): Promise<void> {
    if (isPreviewMode()) {
      previewDb.stores = previewDb.stores.filter((s) => s.id !== id);
      previewDb.products = previewDb.products.filter((p) => p.storeId !== id);
      return;
    }
    return request<void>(`/stores/${id}`, { method: 'DELETE', auth: true });
  },

  // ==========================================
  // C. Products
  // ==========================================
  async getProducts(): Promise<ProductResponse[]> {
    if (isPreviewMode()) {
      return [...previewDb.products];
    }
    return request<ProductResponse[]>('/products');
  },

  async getProductById(id: number): Promise<ProductResponse> {
    if (isPreviewMode()) {
      const found = previewDb.products.find((p) => p.id === id);
      if (!found) throw makeMockError(404, 'Not Found', `Product ${id} not found.`);
      return found;
    }
    return request<ProductResponse>(`/products/${id}`);
  },

  async getProductsByStore(storeId: number): Promise<ProductResponse[]> {
    if (isPreviewMode()) {
      return previewDb.products.filter((p) => p.storeId === storeId);
    }
    return request<ProductResponse[]>(`/products/store/${storeId}`);
  },

  async searchProducts(keyword: string): Promise<ProductResponse[]> {
    if (isPreviewMode()) {
      const q = keyword.trim().toLowerCase();
      if (!q) return [...previewDb.products];
      return previewDb.products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description?.toLowerCase().includes(q) ?? false) ||
          p.storeName.toLowerCase().includes(q),
      );
    }
    return request<ProductResponse[]>(
      `/products/search?keyword=${encodeURIComponent(keyword)}`,
    );
  },

  async createProduct(payload: ProductRequest): Promise<ProductResponse> {
    if (isPreviewMode()) {
      const store = previewDb.stores.find((s) => s.id === payload.storeId);
      if (!store) throw makeMockError(404, 'Not Found', 'Selected store does not exist.');
      const now = new Date().toISOString();
      const created: ProductResponse = {
        id: nextId(),
        name: payload.name.trim(),
        description: payload.description?.trim() || null,
        price: Number(payload.price),
        stockQuantity: payload.stockQuantity ?? 0,
        imageUrl: payload.imageUrl?.trim() || null,
        storeId: store.id,
        storeName: store.name,
        createdAt: now,
        updatedAt: now,
      };
      previewDb.products.unshift(created);
      return created;
    }
    return request<ProductResponse>('/products', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async updateProduct(id: number, payload: ProductRequest): Promise<ProductResponse> {
    if (isPreviewMode()) {
      const idx = previewDb.products.findIndex((p) => p.id === id);
      if (idx === -1) throw makeMockError(404, 'Not Found', `Product ${id} not found.`);
      const store = previewDb.stores.find((s) => s.id === payload.storeId);
      if (!store) throw makeMockError(404, 'Not Found', 'Selected store does not exist.');
      const updated: ProductResponse = {
        ...previewDb.products[idx],
        name: payload.name.trim(),
        description: payload.description?.trim() || null,
        price: Number(payload.price),
        stockQuantity: payload.stockQuantity ?? previewDb.products[idx].stockQuantity,
        imageUrl: payload.imageUrl?.trim() || previewDb.products[idx].imageUrl,
        storeId: store.id,
        storeName: store.name,
        updatedAt: new Date().toISOString(),
      };
      previewDb.products[idx] = updated;
      return updated;
    }
    return request<ProductResponse>(`/products/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async deleteProduct(id: number): Promise<void> {
    if (isPreviewMode()) {
      previewDb.products = previewDb.products.filter((p) => p.id !== id);
      return;
    }
    return request<void>(`/products/${id}`, { method: 'DELETE', auth: true });
  },

  // ==========================================
  // D. Orders
  // ==========================================
  async checkout(payload: CheckoutRequest): Promise<OrderResponse> {
    if (isPreviewMode()) {
      const currentUser = getStoredUser();
      if (!currentUser) {
        throw makeMockError(401, 'Unauthorized', 'Please log in to complete checkout.');
      }
      if (!payload.deliveryAddress.trim()) {
        throw makeMockError(400, 'Validation Failed', 'Delivery address is required.', {
          deliveryAddress: 'Delivery address is required',
        });
      }
      if (payload.items.length === 0) {
        throw makeMockError(400, 'Validation Failed', 'Cart cannot be empty.');
      }

      const orderItems: OrderItemResponse[] = [];
      for (const reqItem of payload.items) {
        const product = previewDb.products.find((p) => p.id === reqItem.productId);
        if (!product) {
          throw makeMockError(404, 'Not Found', `Product ${reqItem.productId} not found.`);
        }
        if (reqItem.quantity > product.stockQuantity) {
          throw makeMockError(
            409,
            'Insufficient Stock',
            `Only ${product.stockQuantity} unit(s) of "${product.name}" remain in stock.`,
          );
        }
        product.stockQuantity -= reqItem.quantity;
        orderItems.push({
          productId: product.id,
          productName: product.name,
          storeName: product.storeName,
          quantity: reqItem.quantity,
          unitPrice: product.price,
          subtotal: Number((product.price * reqItem.quantity).toFixed(2)),
        });
      }

      const totalAmount = Number(
        orderItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2),
      );
      const created: OrderResponse = {
        orderId: nextId(),
        studentName: currentUser.fullName,
        matricNumber: currentUser.matricNumber ?? 'ADMIN-TEST',
        deliveryAddress: payload.deliveryAddress.trim(),
        status: 'PENDING',
        totalAmount,
        items: orderItems,
        createdAt: new Date().toISOString(),
      };
      previewDb.orders.unshift(created);
      return created;
    }
    return request<OrderResponse>('/orders/checkout', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async getOrders(): Promise<OrderResponse[]> {
    if (isPreviewMode()) {
      const user = getStoredUser();
      if (!user) throw makeMockError(401, 'Unauthorized', 'Authentication required.');
      if (user.role === 'ADMINISTRATOR') {
        return [...previewDb.orders];
      }
      return previewDb.orders.filter(
        (o) => !user.matricNumber || o.matricNumber === user.matricNumber || o.studentName === user.fullName,
      );
    }
    return request<OrderResponse[]>('/orders', { auth: true });
  },

  async getOrderById(id: number): Promise<OrderResponse> {
    if (isPreviewMode()) {
      const found = previewDb.orders.find((o) => o.orderId === id);
      if (!found) throw makeMockError(404, 'Not Found', `Order #${id} not found.`);
      return found;
    }
    return request<OrderResponse>(`/orders/${id}`, { auth: true });
  },

  async updateOrderStatus(
    id: number,
    payload: UpdateOrderStatusRequest,
  ): Promise<OrderResponse> {
    if (isPreviewMode()) {
      const idx = previewDb.orders.findIndex((o) => o.orderId === id);
      if (idx === -1) throw makeMockError(404, 'Not Found', `Order #${id} not found.`);
      const updated: OrderResponse = {
        ...previewDb.orders[idx],
        status: payload.status,
      };
      previewDb.orders[idx] = updated;
      return updated;
    }
    return request<OrderResponse>(`/orders/${id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(payload),
    });
  },
};
