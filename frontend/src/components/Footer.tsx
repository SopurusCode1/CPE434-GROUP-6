import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../utils/apiClient';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <ShoppingBag className="h-4 w-4" />
          </div>
          <div>
            <span className="font-bold text-slate-900">Hebron Mall</span>
            <span className="ml-2 text-xs text-slate-400">
              Campus E-Commerce Platform · NGN (₦)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <Link to="/" className="hover:text-indigo-600">
            Marketplace
          </Link>
          <Link to="/cart" className="hover:text-indigo-600">
            Cart &amp; Checkout
          </Link>
          <Link to="/orders" className="hover:text-indigo-600">
            My Orders
          </Link>
          <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-600">
            API: {API_BASE_URL}
          </span>
        </div>
      </div>
    </footer>
  );
}
