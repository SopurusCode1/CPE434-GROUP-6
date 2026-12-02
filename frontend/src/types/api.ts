// --- AUTH & USERS ---
export interface LoginRequest {
  email: string; // required, valid email
  password: string; // required
}

export interface AuthResponse {
  token: string;
  email: string;
}

export interface StudentRegisterRequest {
  fullName: string; // required
  email: string; // required, valid email
  password: string; // required, min 8 chars
  matricNumber: string; // required, unique
}

export interface AdminRegisterRequest {
  fullName: string; // required
  email: string; // required, valid email
  password: string; // required, min 8 chars
}

export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  role: 'STUDENT' | 'ADMINISTRATOR';
  matricNumber: string | null; // null if ADMINISTRATOR
  createdAt: string; // ISO-8601 DateTime
  updatedAt: string; // ISO-8601 DateTime
}

// --- STORES ---
export interface StoreRequest {
  name: string; // required, max 120 chars
  slug?: string; // optional (auto-generated on backend if omitted), max 150 chars
  description?: string; // optional
  address: string; // required
  city?: string; // optional, max 100 chars
  phoneNumber?: string; // optional, regex: ^\+?[0-9]{10,15}$
  active?: boolean; // optional, defaults to true
}

export interface StoreResponse {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  address: string;
  city: string | null;
  phoneNumber: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// --- PRODUCTS ---
export interface ProductRequest {
  name: string; // required, max 150 chars
  description?: string; // optional
  price: number; // required, > 0
  stockQuantity?: number; // optional, >= 0, defaults to 0
  imageUrl?: string; // optional
  storeId: number; // required
}

export interface ProductResponse {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stockQuantity: number;
  imageUrl: string | null;
  storeId: number;
  storeName: string;
  createdAt: string;
  updatedAt: string;
}

// --- ORDERS ---
export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PROCESSING'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItemRequest {
  productId: number; // required
  quantity: number; // required, min 1
}

export interface CheckoutRequest {
  deliveryAddress: string; // required (e.g., "Daniel Hall, Room B204")
  items: OrderItemRequest[]; // required, non-empty array
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus; // required
}

export interface OrderItemResponse {
  productId: number;
  productName: string;
  storeName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderResponse {
  orderId: number;
  studentName: string;
  matricNumber: string;
  deliveryAddress: string;
  status: OrderStatus;
  totalAmount: number;
  items: OrderItemResponse[];
  createdAt: string;
}

// --- ERROR RESPONSE ---
export interface ApiErrorResponse {
  status: number; // 400, 401, 403, 404, 409, 500
  error: string; // e.g., "Validation Failed", "Unauthorized", "Not Found", "Conflict"
  message: string; // Human-readable error message
  fieldErrors: Record<string, string> | null; // Map of fieldName -> errorMessage on 400 validation errors
  timestamp: string;
}
