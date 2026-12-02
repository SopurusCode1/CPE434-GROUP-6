import { ArrowUpRight, MapPin, Phone, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { StoreResponse } from '../types';

export function StoreCard({
  store,
  productCount,
}: {
  store: StoreResponse;
  productCount?: number;
}) {
  return (
    <Link
      to={`/stores/${store.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
            <Store className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2">
            {typeof productCount === 'number' ? (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {productCount} {productCount === 1 ? 'item' : 'items'}
              </span>
            ) : null}
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                store.active
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {store.active ? 'Open' : 'Inactive'}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
            {store.name}
          </h3>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-600" />
        </div>

        {store.description ? (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {store.description}
          </p>
        ) : null}
      </div>

      <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">
            {store.address}
            {store.city ? `, ${store.city}` : ''}
          </span>
        </div>
        {store.phoneNumber ? (
          <div className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>{store.phoneNumber}</span>
          </div>
        ) : null}
      </div>
    </Link>
  );
}
