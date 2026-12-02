import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  MapPin,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../components';
import { useAuth, useCart, useToast } from '../hooks';
import { ApiError, apiService } from '../utils/apiClient';
import { formatNaira } from '../utils/format';

export function CartPage() {
  const { items, subtotal, totalItems, updateQuantity, removeItem, clearCart } =
    useCart();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to place your order.', 'info');
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    if (!deliveryAddress.trim()) {
      setErrorMessage('Please enter your hostel/hall and room number.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const order = await apiService.checkout({
        deliveryAddress: deliveryAddress.trim(),
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });
      clearCart();
      showToast(
        `Order #${order.orderId} placed successfully!`,
        'success',
      );
      navigate('/orders');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Checkout failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Shopping Cart &amp; Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review your items, adjust quantities, and enter your campus delivery
          address.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your Hebron Mall cart is empty"
          description="Browse campus stores and add products to your cart before checking out."
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Browse Marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-7">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <Link
                  to={`/products/${item.productId}`}
                  className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-indigo-400">
                      <Package className="h-7 w-7" />
                    </div>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-indigo-600">
                    {item.storeName}
                  </p>
                  <Link
                    to={`/products/${item.productId}`}
                    className="block truncate text-sm font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatNaira(item.price)} each · {item.stockQuantity} in stock
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      className="p-2 text-slate-600 hover:text-slate-900"
                      aria-label={`Decrease quantity for ${item.name}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center text-xs font-bold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.stockQuantity}
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-35"
                      aria-label={`Increase quantity for ${item.name}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900">
                      {formatNaira(item.price * item.quantity)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleCheckout}
              className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <h2 className="text-lg font-extrabold text-slate-900">
                Order Summary
              </h2>

              <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Items ({totalItems})</span>
                  <span className="font-semibold text-slate-900">
                    {formatNaira(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Campus Hostel Delivery</span>
                  <span className="font-semibold text-emerald-600">Free</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">Total</span>
                <span className="text-2xl font-extrabold text-indigo-600">
                  {formatNaira(subtotal)}
                </span>
              </div>

              {errorMessage ? (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              <div className="mt-5">
                <label
                  htmlFor="delivery-address"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Campus Delivery Address (Hall &amp; Room)
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                  <textarea
                    id="delivery-address"
                    rows={3}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="e.g., Daniel Hall, Room B204"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting
                  ? 'Placing Order...'
                  : isAuthenticated
                    ? 'Submit Order'
                    : 'Sign In to Checkout'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
