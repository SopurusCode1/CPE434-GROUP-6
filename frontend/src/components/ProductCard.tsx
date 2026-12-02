import { Package, ShoppingBag, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart, useToast } from '../hooks';
import type { ProductResponse } from '../types';
import { formatNaira } from '../utils/format';

export function ProductCard({ product }: { product: ProductResponse }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const outOfStock = product.stockQuantity <= 0;

  const handleQuickAdd = () => {
    const result = addToCart(product, 1);
    if (result.added > 0) {
      showToast(`Added "${product.name}" to your cart.`, 'success');
    } else {
      showToast(
        `Maximum available stock (${product.stockQuantity}) already in cart.`,
        'info',
      );
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-[16/11] overflow-hidden bg-slate-100"
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 text-indigo-400">
            <Package className="h-12 w-12" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          {outOfStock ? (
            <span className="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
              Out of Stock
            </span>
          ) : product.stockQuantity <= 6 ? (
            <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
              Only {product.stockQuantity} left
            </span>
          ) : (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs backdrop-blur-xs">
              In Stock ({product.stockQuantity})
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-indigo-600">
          <Store className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{product.storeName}</span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 text-base font-bold leading-snug text-slate-900 transition-colors hover:text-indigo-600"
        >
          {product.name}
        </Link>

        {product.description ? (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {product.description}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Price
            </p>
            <p className="text-lg font-extrabold text-slate-900">
              {formatNaira(product.price)}
            </p>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {outOfStock ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  );
}
