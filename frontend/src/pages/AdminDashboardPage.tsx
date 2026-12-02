import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ClipboardList,
  Edit3,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Store,
  Trash2,
  Users,
} from 'lucide-react';
import { Modal, OrderStatusBadge } from '../components';
import { useAuth, useToast } from '../hooks';
import type {
  OrderResponse,
  OrderStatus,
  ProductRequest,
  ProductResponse,
  StoreRequest,
  StoreResponse,
  UserResponse,
} from '../types';
import { ApiError, apiService } from '../utils/apiClient';
import { formatDateTime, formatNaira, ORDER_STATUS_FLOW } from '../utils/format';

type AdminTab = 'stores' | 'products' | 'orders' | 'users';

const EMPTY_STORE_FORM: StoreRequest = {
  name: '',
  slug: '',
  description: '',
  address: '',
  city: 'Ota',
  phoneNumber: '',
  active: true,
};

const EMPTY_PRODUCT_FORM: ProductRequest = {
  name: '',
  description: '',
  price: 0,
  stockQuantity: 10,
  imageUrl: '',
  storeId: 0,
};

export function AdminDashboardPage() {
  const { apiMode } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('stores');
  const [stores, setStores] = useState<StoreResponse[]>([]);
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [students, setStudents] = useState<UserResponse[]>([]);
  const [admins, setAdmins] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderLookupId, setOrderLookupId] = useState('');

  // Store modal state
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreResponse | null>(null);
  const [storeForm, setStoreForm] = useState<StoreRequest>(EMPTY_STORE_FORM);
  const [savingStore, setSavingStore] = useState(false);

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductResponse | null>(
    null,
  );
  const [productForm, setProductForm] =
    useState<ProductRequest>(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [storesData, productsData, ordersData, studentsData, adminsData] =
        await Promise.all([
          apiService.getStores(),
          apiService.getProducts(),
          apiService.getOrders().catch(() => [] as OrderResponse[]),
          apiService.getStudents().catch(() => [] as UserResponse[]),
          apiService.getAdmins().catch(() => [] as UserResponse[]),
        ]);
      setStores(storesData);
      setProducts(productsData);
      setOrders(ordersData);
      setStudents(studentsData);
      setAdmins(adminsData);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load admin data.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAll();
  }, [apiMode, loadAll]);

  // --- Store Handlers ---
  const openCreateStore = () => {
    setEditingStore(null);
    setStoreForm(EMPTY_STORE_FORM);
    setStoreModalOpen(true);
  };

  const openEditStore = (store: StoreResponse) => {
    setEditingStore(store);
    setStoreForm({
      name: store.name,
      slug: store.slug,
      description: store.description ?? '',
      address: store.address,
      city: store.city ?? '',
      phoneNumber: store.phoneNumber ?? '',
      active: store.active,
    });
    setStoreModalOpen(true);
  };

  const handleSaveStore = async (e: FormEvent) => {
    e.preventDefault();
    setSavingStore(true);
    try {
      const payload: StoreRequest = {
        name: storeForm.name.trim(),
        slug: storeForm.slug?.trim() || undefined,
        description: storeForm.description?.trim() || undefined,
        address: storeForm.address.trim(),
        city: storeForm.city?.trim() || undefined,
        phoneNumber: storeForm.phoneNumber?.trim() || undefined,
        active: storeForm.active,
      };
      if (editingStore) {
        const updated = await apiService.updateStore(editingStore.id, payload);
        setStores((prev) =>
          prev.map((s) => (s.id === updated.id ? updated : s)),
        );
        showToast(`Updated store "${updated.name}".`, 'success');
      } else {
        const created = await apiService.createStore(payload);
        setStores((prev) => [created, ...prev]);
        showToast(`Created store "${created.name}".`, 'success');
      }
      setStoreModalOpen(false);
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to save store.',
        'error',
      );
    } finally {
      setSavingStore(false);
    }
  };

  const handleDeleteStore = async (store: StoreResponse) => {
    if (!window.confirm(`Delete store "${store.name}"?`)) return;
    try {
      await apiService.deleteStore(store.id);
      setStores((prev) => prev.filter((s) => s.id !== store.id));
      setProducts((prev) => prev.filter((p) => p.storeId !== store.id));
      showToast(`Deleted store "${store.name}".`, 'info');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Failed to delete store.',
        'error',
      );
    }
  };

  // --- Product Handlers ---
  const openCreateProduct = () => {
    setEditingProduct(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      storeId: stores[0]?.id ?? 0,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (product: ProductResponse) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description ?? '',
      price: product.price,
      stockQuantity: product.stockQuantity,
      imageUrl: product.imageUrl ?? '',
      storeId: product.storeId,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload: ProductRequest = {
        name: productForm.name.trim(),
        description: productForm.description?.trim() || undefined,
        price: Number(productForm.price),
        stockQuantity: Number(productForm.stockQuantity ?? 0),
        imageUrl: productForm.imageUrl?.trim() || undefined,
        storeId: Number(productForm.storeId),
      };
      if (editingProduct) {
        const updated = await apiService.updateProduct(
          editingProduct.id,
          payload,
        );
        setProducts((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p)),
        );
        showToast(`Updated "${updated.name}".`, 'success');
      } else {
        const created = await apiService.createProduct(payload);
        setProducts((prev) => [created, ...prev]);
        showToast(`Added "${created.name}" to catalog.`, 'success');
      }
      setProductModalOpen(false);
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to save product.',
        'error',
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: ProductResponse) => {
    if (!window.confirm(`Delete product "${product.name}"?`)) return;
    try {
      await apiService.deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showToast(`Deleted "${product.name}".`, 'info');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Failed to delete product.',
        'error',
      );
    }
  };

  // --- Order Handlers ---
  const handleLookupOrder = async (e: FormEvent) => {
    e.preventDefault();
    const numericId = Number(orderLookupId.trim());
    if (!numericId) return;
    try {
      const found = await apiService.getOrderById(numericId);
      setOrders((prev) => {
        const exists = prev.some((o) => o.orderId === found.orderId);
        return exists
          ? prev.map((o) => (o.orderId === found.orderId ? found : o))
          : [found, ...prev];
      });
      showToast(`Loaded Order #${found.orderId}.`, 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : `Order #${numericId} not found.`,
        'error',
      );
    }
  };

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      const updated = await apiService.updateOrderStatus(orderId, { status });
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? updated : o)),
      );
      showToast(`Order #${orderId} updated to ${status}.`, 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to update order status.',
        'error',
      );
    }
  };

  const lowStockCount = products.filter((p) => p.stockQuantity <= 5).length;
  const pendingOrderCount = orders.filter(
    (o) => o.status === 'PENDING' || o.status === 'PROCESSING',
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Management Console
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Hebron Mall Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage campus stores, product inventory, order fulfilment, and users.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openCreateStore}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            New Store
          </button>
          <button
            type="button"
            disabled={stores.length === 0}
            onClick={openCreateProduct}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            New Product
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Active Stores
            </span>
            <Store className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {stores.filter((s) => s.active).length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {stores.length} total registered
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Catalog Products
            </span>
            <Package className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {products.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Across {stores.length} campus stores
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Low / Out of Stock
            </span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {lowStockCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Items with ≤ 5 units left
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Open Orders
            </span>
            <ClipboardList className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {pendingOrderCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {orders.length} total tracked orders
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            { id: 'stores', label: 'Manage Stores', icon: Store },
            { id: 'products', label: 'Manage Products', icon: Package },
            { id: 'orders', label: 'Manage Orders', icon: ClipboardList },
            { id: 'users', label: 'Users Directory', icon: Users },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ) : tab === 'stores' ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Store</th>
                  <th className="px-5 py-3.5 font-semibold">Location</th>
                  <th className="px-5 py-3.5 font-semibold">Phone</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stores.map((store) => (
                  <tr key={store.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">{store.name}</p>
                      <p className="text-xs text-slate-500">/{store.slug}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {store.address}
                      {store.city ? `, ${store.city}` : ''}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {store.phoneNumber || '—'}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          store.active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {store.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditStore(store)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                          aria-label={`Edit ${store.name}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteStore(store)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${store.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'products' ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Product</th>
                  <th className="px-5 py-3.5 font-semibold">Store</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Price (NGN)
                  </th>
                  <th className="px-5 py-3.5 text-right font-semibold">Stock</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">{product.name}</p>
                      <p className="line-clamp-1 max-w-xs text-xs text-slate-500">
                        {product.description || 'No description'}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-indigo-600">
                      {product.storeName}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-slate-900">
                      {formatNaira(product.price)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.stockQuantity === 0
                            ? 'bg-rose-50 text-rose-700'
                            : product.stockQuantity <= 5
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {product.stockQuantity}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditProduct(product)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(product)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'orders' ? (
        <div className="space-y-4">
          <form
            onSubmit={handleLookupOrder}
            className="flex max-w-md items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                min={1}
                value={orderLookupId}
                onChange={(e) => setOrderLookupId(e.target.value)}
                placeholder="Look up order by ID (GET /orders/{id})..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Fetch Order
            </button>
          </form>

          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No orders loaded yet. Use the Order ID lookup above or place an
                order to inspect fulfilment.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.orderId}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-base font-extrabold text-slate-900">
                          Order #{order.orderId}
                        </span>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {order.studentName} ({order.matricNumber}) ·{' '}
                        {order.deliveryAddress} · {formatDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-base font-extrabold text-indigo-600">
                        {formatNaira(order.totalAmount)}
                      </span>
                      <select
                        aria-label={`Update status for order ${order.orderId}`}
                        value={order.status}
                        onChange={(e) =>
                          void handleStatusChange(
                            order.orderId,
                            e.target.value as OrderStatus,
                          )
                        }
                        className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                      >
                        {ORDER_STATUS_FLOW.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    {order.items.map((item) => (
                      <span
                        key={`${order.orderId}-${item.productId}`}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                      >
                        {item.quantity} × {item.productName} (
                        {formatNaira(item.subtotal)})
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900">
              Students ({students.length})
            </h2>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {students.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{s.fullName}</p>
                    <p className="text-slate-500">{s.email}</p>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-700">
                    {s.matricNumber || 'N/A'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900">
              Administrators ({admins.length})
            </h2>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {admins.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{a.fullName}</p>
                    <p className="text-slate-500">{a.email}</p>
                  </div>
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                    ADMIN
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Store Create/Edit Modal */}
      <Modal
        open={storeModalOpen}
        onClose={() => setStoreModalOpen(false)}
        title={editingStore ? 'Edit Campus Store' : 'Create Campus Store'}
        subtitle="Configure vendor profile and campus pickup location."
      >
        <form onSubmit={handleSaveStore} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Store Name *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={storeForm.name}
              onChange={(e) =>
                setStoreForm((f) => ({ ...f, name: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Slug (optional)
              </label>
              <input
                type="text"
                maxLength={150}
                value={storeForm.slug ?? ''}
                onChange={(e) =>
                  setStoreForm((f) => ({ ...f, slug: e.target.value }))
                }
                placeholder="auto-generated"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                City
              </label>
              <input
                type="text"
                maxLength={100}
                value={storeForm.city ?? ''}
                onChange={(e) =>
                  setStoreForm((f) => ({ ...f, city: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Address *
            </label>
            <input
              type="text"
              required
              value={storeForm.address}
              onChange={(e) =>
                setStoreForm((f) => ({ ...f, address: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Phone Number (e.g. +2348035550101)
            </label>
            <input
              type="text"
              pattern="^\+?[0-9]{10,15}$"
              value={storeForm.phoneNumber ?? ''}
              onChange={(e) =>
                setStoreForm((f) => ({ ...f, phoneNumber: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              rows={3}
              value={storeForm.description ?? ''}
              onChange={(e) =>
                setStoreForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={storeForm.active ?? true}
              onChange={(e) =>
                setStoreForm((f) => ({ ...f, active: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            Store is active and visible on marketplace
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStoreModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingStore}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {savingStore ? 'Saving...' : 'Save Store'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Product Create/Edit Modal */}
      <Modal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
        subtitle="Assign product pricing in NGN (₦) and available campus stock."
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Store *
            </label>
            <select
              required
              value={productForm.storeId}
              onChange={(e) =>
                setProductForm((f) => ({
                  ...f,
                  storeId: Number(e.target.value),
                }))
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Product Name *
            </label>
            <input
              type="text"
              required
              maxLength={150}
              value={productForm.name}
              onChange={(e) =>
                setProductForm((f) => ({ ...f, name: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Price (₦) *
              </label>
              <input
                type="number"
                required
                min={0.01}
                step="0.01"
                value={productForm.price}
                onChange={(e) =>
                  setProductForm((f) => ({
                    ...f,
                    price: Number(e.target.value),
                  }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Stock Quantity
              </label>
              <input
                type="number"
                min={0}
                value={productForm.stockQuantity ?? 0}
                onChange={(e) =>
                  setProductForm((f) => ({
                    ...f,
                    stockQuantity: Number(e.target.value),
                  }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Image URL (optional)
            </label>
            <input
              type="url"
              value={productForm.imageUrl ?? ''}
              onChange={(e) =>
                setProductForm((f) => ({ ...f, imageUrl: e.target.value }))
              }
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              rows={3}
              value={productForm.description ?? ''}
              onChange={(e) =>
                setProductForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProductModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProduct}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {savingProduct ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
