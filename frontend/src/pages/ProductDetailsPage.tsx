import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components';
import { useAuth, useCart, useToast } from '../hooks';
import type { ProductResponse } from '../types';
import { apiService } from '../utils/apiClient';
import { formatNaira } from '../utils/format';

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { apiMode } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<ProductResponse | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await apiService.getProductById(Number(id));
        if (!cancelled) {
          setProduct(data);
          setQuantity(data.stockQuantity > 0 ? 1 : 0);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Product not found.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id, apiMode]);

  const handleAddToCart = () => {
    if (!product || product.stockQuantity <= 0) return;
    const res = addToCart(product, quantity);
    if (res.added > 0) {
      showToast(
        `Added ${res.added} × "${product.name}" to your cart.`,
        'success',
      );
    } else {
      showToast(
        `Cart already holds the maximum available stock (${product.stockQuantity}).`,
        'info',
      );
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          icon={Package}
          title="Product not found"
          description={error ?? 'This item may have been removed.'}
          action={
            <Link
              to="/"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Return to Marketplace
            </Link>
          }
        />
      </div>
    );
  }

  const outOfStock = product.stockQuantity <= 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs md:grid-cols-12">
        {/* Image */}
        <div className="bg-slate-100 md:col-span-6">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full min-h-[300px] w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[300px] w-full items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 text-indigo-400">
              <Package className="h-16 w-16" />
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col p-6 sm:p-8 md:col-span-6">
          <Link
            to={`/stores/${product.storeId}`}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Store className="h-3.5 w-3.5" />
            {product.storeName}
          </Link>

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {product.name}
          </h1>

          <p className="mt-4 text-3xl font-extrabold text-indigo-600">
            {formatNaira(product.price)}
          </p>

          <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
            {outOfStock ? (
              <span className="rounded-full bg-rose-50 px-3 py-1 text-rose-700">
                Out of Stock (0 available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {product.stockQuantity} in stock and ready for campus delivery
              </span>
            )}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Product Description
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {product.description || 'No additional description provided.'}
            </p>
          </div>

          <div className="mt-auto pt-8">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  disabled={outOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[2.5rem] text-center text-sm font-bold text-slate-900">
                  {outOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || quantity >= product.stockQuantity}
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stockQuantity, q + 1))
                  }
                  className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
