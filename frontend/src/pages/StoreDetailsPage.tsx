import { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, Package, Phone, Store } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState, ProductCard } from '../components';
import { useAuth } from '../hooks';
import type { ProductResponse, StoreResponse } from '../types';
import { apiService } from '../utils/apiClient';

export function StoreDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { apiMode } = useAuth();
  const [store, setStore] = useState<StoreResponse | null>(null);
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!slug) return;
      setLoading(true);
      setError(null);
      try {
        const isNumericId = /^\d+$/.test(slug);
        const storeData = isNumericId
          ? await apiService.getStoreById(Number(slug))
          : await apiService.getStoreBySlug(slug);
        const storeProducts = await apiService.getProductsByStore(storeData.id);
        if (!cancelled) {
          setStore(storeData);
          setProducts(storeProducts);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Store not found.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [slug, apiMode]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          icon={Store}
          title="Store unavailable"
          description={error ?? 'This campus store could not be found.'}
          action={
            <Link
              to="/"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Back to Marketplace
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      {/* Store Profile Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
              <Store className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {store.name}
                </h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    store.active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {store.active ? 'Open Now' : 'Inactive'}
                </span>
              </div>
              {store.description ? (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                  {store.description}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs text-slate-600 md:min-w-[260px]">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <span>
                {store.address}
                {store.city ? `, ${store.city}` : ''}
              </span>
            </div>
            {store.phoneNumber ? (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-indigo-600" />
                <span>{store.phoneNumber}</span>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Store Products */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Products from {store.name}
            </h2>
            <p className="text-xs text-slate-500">
              {products.length} {products.length === 1 ? 'item' : 'items'} listed
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products in this store yet"
            description="Check back soon or explore other campus vendors."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
