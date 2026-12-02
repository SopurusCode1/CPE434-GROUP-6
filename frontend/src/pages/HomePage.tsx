import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, ProductCard, StoreCard } from '../components';
import { useAuth } from '../hooks';
import type { ProductResponse, StoreResponse } from '../types';
import { apiService } from '../utils/apiClient';

export function HomePage() {
  const { apiMode, setApiMode } = useAuth();
  const [stores, setStores] = useState<StoreResponse[]>([]);
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<number | 'all'>('all');
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [storesData, productsData] = await Promise.all([
        apiService.getStores(),
        apiService.getProducts(),
      ]);
      setStores(storesData);
      setProducts(productsData);
      setSelectedStoreId('all');
      setSearchInput('');
      setActiveQuery('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load marketplace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMarketplace();
  }, [apiMode, loadMarketplace]);

  const handleStoreFilter = async (storeId: number | 'all') => {
    setSelectedStoreId(storeId);
    setActiveQuery('');
    setSearchInput('');
    setProductsLoading(true);
    setError(null);
    try {
      const data =
        storeId === 'all'
          ? await apiService.getProducts()
          : await apiService.getProductsByStore(storeId);
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to filter products.');
    } finally {
      setProductsLoading(false);
    }
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    setSelectedStoreId('all');
    setActiveQuery(q);
    setProductsLoading(true);
    setError(null);
    try {
      const data = q
        ? await apiService.searchProducts(q)
        : await apiService.getProducts();
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setProductsLoading(false);
    }
  };

  const clearSearch = async () => {
    setSearchInput('');
    setActiveQuery('');
    await handleStoreFilter('all');
  };

  const productCountsByStore = useMemo(() => {
    const counts = new Map<number, number>();
    for (const p of products) {
      counts.set(p.storeId, (counts.get(p.storeId) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  return (
    <div className="space-y-10 pb-14">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
                <Sparkles className="h-3.5 w-3.5" />
                Hebron Campus E-Commerce Platform
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Everything on campus, delivered to your hall.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Browse verified campus vendors, check real-time stock in Nigerian
                Naira (₦), and place hostel delivery orders straight from your
                student account.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search calculators, snacks, hoodies, textbooks..."
                    className="w-full rounded-xl border border-white/15 bg-white/10 py-3 pr-9 pl-10 text-sm text-white placeholder-slate-300 backdrop-blur-xs focus:border-indigo-400 focus:bg-white/15 focus:outline-none"
                  />
                  {searchInput ? (
                    <button
                      type="button"
                      onClick={() => void clearSearch()}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-300 hover:text-white"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-400"
                >
                  Search
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Quick Campus Metrics Card */}
            <div className="grid grid-cols-2 gap-3.5 lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-xs">
                <Store className="h-5 w-5 text-indigo-300" />
                <p className="mt-3 text-2xl font-extrabold text-white">
                  {stores.length}
                </p>
                <p className="text-xs text-slate-300">Active Campus Stores</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-xs">
                <Sparkles className="h-5 w-5 text-amber-300" />
                <p className="mt-3 text-2xl font-extrabold text-white">
                  {products.length}
                </p>
                <p className="text-xs text-slate-300">Catalog Products</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-xs">
                <Truck className="h-5 w-5 text-emerald-300" />
                <p className="mt-3 text-sm font-bold text-white">Hostel Drop-off</p>
                <p className="mt-0.5 text-xs text-slate-300">
                  Direct to Hall &amp; Room
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-xs">
                <ShieldCheck className="h-5 w-5 text-sky-300" />
                <p className="mt-3 text-sm font-bold text-white">JWT Protected</p>
                <p className="mt-0.5 text-xs text-slate-300">
                  Student &amp; Admin Roles
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        {error ? (
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <p className="text-sm font-bold">Connection Notice</p>
                <p className="text-xs text-rose-700">{error}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadMarketplace()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-xs hover:bg-rose-100"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
              {apiMode === 'live' ? (
                <button
                  type="button"
                  onClick={() => setApiMode('preview')}
                  className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Use Preview Data
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Active Stores Section */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                Active Campus Stores
              </h2>
              <p className="text-sm text-slate-500">
                Explore verified vendors inside Hebron Mall
              </p>
            </div>
            <Link
              to="/register"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Need an account? Register &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                />
              ))}
            </div>
          ) : stores.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No active stores yet"
              description="Once an administrator creates a store, it will appear here."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stores.map((store) => (
                <StoreCard
                  key={store.id}
                  store={store}
                  productCount={
                    selectedStoreId === 'all' && !activeQuery
                      ? productCountsByStore.get(store.id)
                      : undefined
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* Product Catalog + Store Filter Pills */}
        <section>
          <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                {activeQuery
                  ? `Search results for "${activeQuery}"`
                  : selectedStoreId === 'all'
                    ? 'Featured Campus Products'
                    : `${stores.find((s) => s.id === selectedStoreId)?.name ?? 'Store'} Catalog`}
              </h2>
              <p className="text-sm text-slate-500">
                {products.length} {products.length === 1 ? 'product' : 'products'}{' '}
                available
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleStoreFilter('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedStoreId === 'all' && !activeQuery
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                All Stores
              </button>
              {stores.map((store) => (
                <button
                  key={store.id}
                  type="button"
                  onClick={() => void handleStoreFilter(store.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    selectedStoreId === store.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {store.name}
                </button>
              ))}
            </div>
          </div>

          {loading || productsLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching products found"
              description="Try clearing your search keyword or switching to a different campus store."
              action={
                <button
                  type="button"
                  onClick={() => void clearSearch()}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Reset Filters
                </button>
              }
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
    </div>
  );
}
