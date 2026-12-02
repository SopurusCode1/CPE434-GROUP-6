import { useCallback, useEffect, useState } from 'react';
import {
  ClipboardList,
  MapPin,
  Receipt,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, OrderStatusBadge } from '../components';
import { useAuth } from '../hooks';
import type { OrderResponse } from '../types';
import { apiService } from '../utils/apiClient';
import { formatDateTime, formatNaira } from '../utils/format';

export function OrdersPage() {
  const { apiMode } = useAuth();
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getOrders();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [apiMode, loadOrders]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track campus deliveries, itemized receipts, and payment statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadOrders()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders yet"
          description="Your campus orders and receipts will appear here after checkout."
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <ShoppingBag className="h-4 w-4" />
              Start Shopping
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article
              key={order.orderId}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                    <Receipt className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-extrabold text-slate-900">
                        Order #{order.orderId}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Placed {formatDateTime(order.createdAt)} · Matric{' '}
                      <span className="font-mono font-semibold text-slate-700">
                        {order.matricNumber}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Total Paid / Due
                  </p>
                  <p className="text-lg font-extrabold text-indigo-600">
                    {formatNaira(order.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="px-5 py-4">
                <div className="mb-4 flex items-center gap-2 text-xs text-slate-600">
                  <MapPin className="h-4 w-4 shrink-0 text-indigo-500" />
                  <span>
                    <strong className="font-semibold text-slate-800">
                      Delivery Address:
                    </strong>{' '}
                    {order.deliveryAddress}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                        <th className="py-2 pr-4 font-semibold">Item</th>
                        <th className="py-2 pr-4 font-semibold">Store</th>
                        <th className="py-2 pr-4 font-semibold text-right">Qty</th>
                        <th className="py-2 pr-4 font-semibold text-right">
                          Unit Price
                        </th>
                        <th className="py-2 font-semibold text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {order.items.map((item) => (
                        <tr key={`${order.orderId}-${item.productId}`}>
                          <td className="py-2.5 pr-4 font-semibold text-slate-900">
                            {item.productName}
                          </td>
                          <td className="py-2.5 pr-4 text-slate-500">
                            {item.storeName}
                          </td>
                          <td className="py-2.5 pr-4 text-right font-medium text-slate-700">
                            {item.quantity}
                          </td>
                          <td className="py-2.5 pr-4 text-right text-slate-600">
                            {formatNaira(item.unitPrice)}
                          </td>
                          <td className="py-2.5 text-right font-bold text-slate-900">
                            {formatNaira(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
