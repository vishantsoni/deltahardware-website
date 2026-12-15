'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Globe,
  Search,
  SearchX,
  ShoppingCart,
} from 'lucide-react';
import {
  FINISH_COLOR_CLASS,
  FinishName,
  HardwareProduct,
  ProductCategory,
} from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { StorefrontShell } from '@/components/StorefrontShell';
import { HardwareImage } from '@/components/HardwareImage';

interface AllProductsViewProps {
  initialCategory?: string;
}

export function AllProductsView({ initialCategory }: AllProductsViewProps) {
  const { categories, products, addToTray } = useDeltaHardware();

  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>(
    initialCategory || 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFinishes, setSelectedFinishes] = useState<
    Record<string, FinishName>
  >({});
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(
    {}
  );
  const [expandedSpecs, setExpandedSpecs] = useState<Record<string, boolean>>({});
  const [recentlyAddedSku, setRecentlyAddedSku] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((prod) => {
      const catMatch = activeCategory === 'all' || prod.category === activeCategory;
      const textMatch =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.sku.toLowerCase().includes(q) ||
        prod.description.toLowerCase().includes(q) ||
        prod.categoryLabel.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, activeCategory, searchQuery]);

  const handleCardAddToQuote = (product: HardwareProduct) => {
    const selectedVarId = selectedVariants[product.sku];
    const currentFinish = selectedFinishes[product.sku] ?? product.defaultFinish;
    const matchedVar =
      product.attributes.find((a) => a.id === selectedVarId) ??
      product.attributes.find(
        (a) => a.attributeValue.toLowerCase() === currentFinish.toLowerCase()
      );
    const variantLabel = matchedVar
      ? matchedVar.attributeName.toLowerCase() === 'finish'
        ? matchedVar.attributeValue
        : `${matchedVar.attributeName}: ${matchedVar.attributeValue}`
      : currentFinish;

    addToTray({
      sku: product.sku,
      name: product.name,
      finish: variantLabel,
      qty: 1,
    });
    setRecentlyAddedSku(product.sku);
    window.setTimeout(() => {
      setRecentlyAddedSku((curr) => (curr === product.sku ? null : curr));
    }, 900);
  };

  return (
    <StorefrontShell activePage="products">
      {/* Page Hero Banner */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin pt-gutter-lg pb-gutter-md">
        <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-inverse-primary">
              <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>ALL ARCHITECTURAL HARDWARE · EXPORTED FROM INDIA</span>
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-inverse-on-surface text-balance">
              All Products
            </h1>
            <p className="font-body text-body-lg text-light-inverse-on-surface/90 text-pretty">
              Explore our complete line of solid-forged mortise locks, 304 stainless steel
              window stays, 3D concealed hinges, and custom hardware categories. Select any
              finish or variant to preview and add directly to your quotation tray.
            </p>
          </div>

          <div className="w-full lg:w-auto grid grid-cols-1 min-[420px]:grid-cols-2 lg:flex lg:flex-wrap items-center gap-gutter-sm shrink-0">
            <Link
              href="/catalogue"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-3 min-h-[44px] rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Browse Catalogue</span>
            </Link>
            <Link
              href="/#quote-desk"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-3 min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
            >
              <span>Request Quote</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Search, Dynamic Category Filters & Complete Product Grid */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-lg pb-section flex flex-col gap-gutter-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div
            className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm pb-1 -mx-gutter-md px-gutter-md sm:mx-0 sm:px-0 sm:pb-0"
            role="group"
            aria-label="Filter all products by category"
          >
            {[
              { slug: 'all', label: 'All Products' },
              ...categories.map((c) => ({ slug: c.slug, label: c.label })),
            ].map((chip) => {
              const active = activeCategory === chip.slug;
              return (
                <button
                  key={chip.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveCategory(chip.slug)}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full font-label text-label-sm sm:text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-high'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <div className="relative flex items-center w-full sm:w-72">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKU, name, category..."
                className="w-full rounded-full bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-gutter-md py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {filteredProducts.length} OF {products.length} MODELS
            </span>
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {filteredProducts.map((product) => {
              const currentFinish =
                selectedFinishes[product.sku] ?? product.defaultFinish;
              const selectedVariantId = selectedVariants[product.sku];
              const activeVariant =
                product.attributes.find((a) => a.id === selectedVariantId) ??
                product.attributes.find(
                  (a) =>
                    a.attributeValue.toLowerCase() === currentFinish.toLowerCase()
                );
              const cardImage = activeVariant?.variantImage || product.image;
              const activeBadgeText = activeVariant
                ? activeVariant.attributeName.toLowerCase() === 'finish'
                  ? activeVariant.attributeValue
                  : `${activeVariant.attributeName}: ${activeVariant.attributeValue}`
                : currentFinish;

              const specsOpen = !!expandedSpecs[product.sku];
              const isAdded = recentlyAddedSku === product.sku;
              const statusBadge =
                product.stockStatus === 'Low Stock'
                  ? 'LOW STOCK'
                  : product.badgeText ?? 'IN STOCK';

              return (
                <article
                  key={product.sku}
                  className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1.5 hover:border-light-primary"
                >
                  <div>
                    <Link
                      href={`/products/${product.sku}`}
                      className="block relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container group"
                    >
                      <HardwareImage
                        src={cardImage}
                        alt={`${product.name} — ${activeBadgeText}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 px-gutter-sm py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface">
                        {activeBadgeText}
                      </span>
                      <span
                        className={`absolute top-3 right-3 px-gutter-sm py-1 rounded-full font-mono text-mono-sm ${
                          product.stockStatus === 'Low Stock'
                            ? 'bg-light-error-container text-light-on-error-container'
                            : 'bg-light-secondary text-light-on-secondary'
                        }`}
                      >
                        {statusBadge}
                      </span>
                    </Link>

                    <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                      <header>
                        <span className="font-mono text-mono-sm text-light-secondary">
                          {product.subtitleTag}
                        </span>
                        <h2 className="font-headline text-title-lg text-light-on-surface mt-1">
                          <Link
                            href={`/products/${product.sku}`}
                            className="hover:text-light-primary transition-colors"
                          >
                            {product.name}
                          </Link>
                        </h2>
                      </header>
                      <p className="text-body-md text-light-on-surface-variant text-pretty">
                        {product.description}
                      </p>

                      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                        <div className="flex items-center gap-2">
                          {product.finishes.map((fin) => {
                            const active =
                              (!selectedVariantId && fin === currentFinish) ||
                              activeVariant?.attributeValue.toLowerCase() ===
                                fin.toLowerCase();
                            return (
                              <button
                                key={fin}
                                type="button"
                                aria-label={`${fin} finish`}
                                onClick={() => {
                                  setSelectedFinishes((prev) => ({
                                    ...prev,
                                    [product.sku]: fin,
                                  }));
                                  const matchingAttr = product.attributes.find(
                                    (a) =>
                                      a.attributeValue.toLowerCase() ===
                                      fin.toLowerCase()
                                  );
                                  setSelectedVariants((prev) => ({
                                    ...prev,
                                    [product.sku]: matchingAttr
                                      ? matchingAttr.id
                                      : '',
                                  }));
                                }}
                                className={`w-5 h-5 rounded-full ${FINISH_COLOR_CLASS[fin]} transition-transform hover:scale-110 ${
                                  active
                                    ? 'ring-2 ring-offset-2 ring-light-primary'
                                    : 'ring-1 ring-light-outline-variant'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSpecs((prev) => ({
                              ...prev,
                              [product.sku]: !prev[product.sku],
                            }))
                          }
                          className="font-mono text-mono-sm text-light-primary hover:underline"
                        >
                          {specsOpen ? 'Hide Specs' : 'View Specs'}
                        </button>
                      </div>

                      {product.attributes.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {product.attributes.map((attr) => {
                            const isSelected = activeVariant?.id === attr.id;
                            return (
                              <button
                                key={attr.id}
                                type="button"
                                onClick={() =>
                                  setSelectedVariants((prev) => ({
                                    ...prev,
                                    [product.sku]: attr.id,
                                  }))
                                }
                                className={`inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full border font-mono text-mono-sm transition-colors ${
                                  isSelected
                                    ? 'border-light-primary bg-light-primary/10 text-light-primary'
                                    : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
                                }`}
                              >
                                <span className="relative w-4 h-4 rounded-full overflow-hidden shrink-0 bg-light-surface-container">
                                  <HardwareImage
                                    src={attr.variantImage}
                                    alt={attr.attributeValue}
                                    fill
                                    className="object-cover"
                                  />
                                </span>
                                <span>{attr.attributeValue}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {specsOpen && (
                        <div className="rounded-md bg-light-surface-container-low p-gutter-sm border border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant flex items-center justify-between gap-2">
                          <span>{product.quickSpec}</span>
                          <Link
                            href={`/products/${product.sku}`}
                            className="text-light-primary hover:underline shrink-0"
                          >
                            Full Page →
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>

                  <footer className="px-gutter-md sm:px-gutter-lg pb-gutter-md sm:pb-gutter-lg pt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {product.footerMeta}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCardAddToQuote(product)}
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-primary text-light-on-primary font-label text-label-sm sm:text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform duration-150 whitespace-nowrap"
                    >
                      <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{isAdded ? 'Added' : 'Add to Quote'}</span>
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <SearchX
              className="w-9 h-9 text-light-on-surface-variant"
              aria-hidden="true"
            />
            <h2 className="font-headline text-title-lg text-light-on-surface">
              No matching hardware found
            </h2>
            <p className="text-body-md text-light-on-surface-variant">
              Reset filters to view all DELTAHARDWARE architectural hardware products.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-2 px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Show All Products
            </button>
          </div>
        )}
      </section>
    </StorefrontShell>
  );
}
