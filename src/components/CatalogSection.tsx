import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product, ProductCategory } from '../types';
import { ProductVisual } from './ProductVisual';

const CATEGORIES: Array<{ id: 'All' | ProductCategory; label: string }> = [
  { id: 'All', label: 'All Items' },
  { id: 'Purifiers', label: 'Purifiers' },
  { id: 'Dispensers', label: 'Dispensers' },
  { id: 'Pumps', label: 'Pumps' },
  { id: 'Filters', label: 'Filters' },
  { id: 'Spares', label: 'Spares' },
];

type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const CatalogSection: React.FC = () => {
  const { products, isApprovedDealer, getEffectivePrice, addToCart, cart } = useStore();
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortMode>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: products.length };
    for (const p of products) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shortSpec.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sort === 'price-asc') return getEffectivePrice(a) - getEffectivePrice(b);
      if (sort === 'price-desc') return getEffectivePrice(b) - getEffectivePrice(a);
      if (sort === 'rating') return b.rating - a.rating;
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });
  }, [products, category, search, sort, getEffectivePrice]);

  const handleQuickAdd = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    const qty = isApprovedDealer ? product.dealerMoq : 1;
    addToCart(product.id, qty);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId((curr) => (curr === product.id ? null : curr)), 1200);
  };

  const openDetail = (product: Product) => {
    setSelectedProduct(product);
    setDetailQty(isApprovedDealer ? product.dealerMoq : 1);
  };

  const handleDetailAdd = () => {
    if (!selectedProduct) return;
    addToCart(selectedProduct.id, detailQty);
    setJustAddedId(selectedProduct.id);
    setSelectedProduct(null);
    setTimeout(() => setJustAddedId(null), 1200);
  };

  return (
    <section id="catalog-section" className="space-y-6">
      {/* Toolbar: Categories + Search + Sort */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {isApprovedDealer ? 'Wholesale Dealer Catalog' : 'Water Systems & Components'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isApprovedDealer
                ? 'Approved dealer rates unlocked across all 54 SKUs with MOQ bulk pricing.'
                : '54 certified RO purifiers, dispensers, booster pumps, membranes, and genuine spares.'}
            </p>
          </div>
          <div className="text-xs font-mono-tabular text-slate-500">
            Showing {filtered.length} of {products.length} SKUs
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat.label} ({categoryCounts[cat.id] || 0})
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search model, SKU, GPD..."
                className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortMode)}
                aria-label="Sort products"
                className="min-h-[40px] rounded-lg border border-slate-200 bg-white pl-8 pr-8 text-xs font-medium text-slate-700 focus:border-sky-600 focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-medium text-slate-900">No matching products found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search filter or switching to All Items.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setSearch('');
            }}
            className="mt-4 min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => {
            const activePrice = getEffectivePrice(product);
            const inCartQty = cart.find((c) => c.productId === product.id)?.quantity ?? 0;
            const addedRecently = justAddedId === product.id;

            return (
              <article
                key={product.id}
                onClick={() => openDetail(product)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <ProductVisual
                    src={product.image}
                    alt={product.name}
                    category={product.category}
                    sku={product.sku}
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-600">
                        {product.category} <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono-tabular">{product.sku}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-700">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-snug text-slate-900">
                      {product.name}
                    </h3>

                    <p className="mt-1.5 text-xs text-slate-500">{product.shortSpec}</p>
                  </div>

                  <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono-tabular text-lg font-semibold text-slate-900">
                          ₹{activePrice.toLocaleString('en-IN')}
                        </span>
                        <span className="font-mono-tabular text-xs text-slate-400 line-through">
                          ₹{(isApprovedDealer ? product.customerPrice : product.mrp).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {isApprovedDealer
                          ? `Dealer MOQ: ${product.dealerMoq} units`
                          : product.stock > 0
                          ? `${product.stock} in stock · ${product.warranty}`
                          : 'Out of stock'}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={product.stock === 0}
                      onClick={(e) => handleQuickAdd(product, e)}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        addedRecently
                          ? 'bg-emerald-700 text-white'
                          : 'bg-sky-700 text-white hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-400'
                      }`}
                    >
                      {addedRecently ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          {isApprovedDealer
                            ? `Add ${product.dealerMoq}`
                            : inCartQty > 0
                            ? `Add (${inCartQty})`
                            : 'Add'}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur-xs">
              <div className="text-xs text-slate-500">
                {selectedProduct.category} <span aria-hidden="true">·</span>{' '}
                <span className="font-mono-tabular">{selectedProduct.sku}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Close product details"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2 sm:p-6">
              <div className="aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <ProductVisual
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  category={selectedProduct.category}
                  sku={selectedProduct.sku}
                />
              </div>

              <div className="flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-slate-900">{selectedProduct.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {selectedProduct.description}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      {isApprovedDealer ? 'Wholesale Dealer Price' : 'Customer Price'}
                    </span>
                    <span className="text-xs text-slate-500">{selectedProduct.warranty}</span>
                  </div>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="font-mono-tabular text-2xl font-bold text-slate-900">
                      ₹{getEffectivePrice(selectedProduct).toLocaleString('en-IN')}
                    </span>
                    <span className="font-mono-tabular text-xs text-slate-400 line-through">
                      ₹{selectedProduct.mrp.toLocaleString('en-IN')} MRP
                    </span>
                  </div>
                  {isApprovedDealer && (
                    <p className="mt-1 text-xs font-medium text-sky-800">
                      Saves ₹{(selectedProduct.customerPrice - selectedProduct.dealerPrice).toLocaleString('en-IN')} per unit vs retail · MOQ {selectedProduct.dealerMoq}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 px-5 py-4 sm:px-6">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Technical Specifications
              </h4>
              <dl className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {selectedProduct.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <dt className="text-slate-500">{spec.label}</dt>
                    <dd className="font-medium text-slate-900">{spec.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">Quantity</span>
                  <div className="flex items-center rounded-lg border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        setDetailQty((q) =>
                          Math.max(isApprovedDealer ? selectedProduct.dealerMoq : 1, q - 1)
                        )
                      }
                      className="h-10 w-10 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-mono-tabular text-sm font-semibold text-slate-900">
                      {detailQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => Math.min(selectedProduct.stock || 50, q + 1))}
                      className="h-10 w-10 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={selectedProduct.stock === 0}
                  onClick={handleDetailAdd}
                  className="min-h-[44px] flex-1 rounded-xl bg-sky-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 disabled:bg-slate-300 sm:flex-none"
                >
                  Add to Cart · ₹
                  {(getEffectivePrice(selectedProduct) * detailQty).toLocaleString('en-IN')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
