'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Globe,
  LayoutGrid,
  List,
  Printer,
  Search,
  SearchX,
  ShoppingCart,
} from 'lucide-react';
import { HardwareProduct, ProductCategory } from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { StorefrontShell } from '@/components/StorefrontShell';
import { HardwareImage } from '@/components/HardwareImage';

interface CatalogueViewProps {
  initialCategory?: string;
}

export function CatalogueView({ initialCategory }: CatalogueViewProps) {
  const { categories, products, addToTray } = useDeltaHardware();

  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>(
    initialCategory || 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'spec-sheet'>('grid');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(
    {}
  );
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
        prod.categoryLabel.toLowerCase().includes(q) ||
        prod.quickSpec.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, activeCategory, searchQuery]);

  const handleAdd = (product: HardwareProduct) => {
    const selectedVarId = selectedVariants[product.sku];
    const activeVariant =
      product.attributes.find((a) => a.id === selectedVarId) ??
      product.attributes[0];
    const variantLabel = activeVariant
      ? activeVariant.attributeName.toLowerCase() === 'finish'
        ? activeVariant.attributeValue
        : `${activeVariant.attributeName}: ${activeVariant.attributeValue}`
      : product.defaultFinish;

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
    <StorefrontShell activePage="catalogue">
      {/* Catalogue Editorial Header */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin pt-gutter-lg pb-gutter-md">
        <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-xl p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-end">
          <div className="lg:col-span-8 flex flex-col gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs px-gutter-md py-1 rounded-full bg-light-primary text-light-on-primary self-start">
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono text-mono-sm">
                2026 ARCHITECTURAL SPECIFICATION CATALOGUE
              </span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-inverse-on-surface text-balance">
              DELTAHARDWARE Export &amp; Specification Catalogue
            </h1>
            <p className="font-body text-body-lg text-light-inverse-on-surface/90 max-w-2xl text-pretty">
              Complete technical catalogue of Indian-engineered mortise locks, 304 stainless
              window stays, and 3D concealed hinges. Inspect material grades, switch finishes
              and variant photos, or switch to Spec Sheet view for rapid project scheduling.
            </p>
          </div>

          <div className="lg:col-span-4 w-full grid grid-cols-1 min-[420px]:grid-cols-2 lg:flex lg:flex-wrap lg:justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Print / PDF</span>
            </button>
            <Link
              href="/#quote-desk"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
            >
              <span>Request Quote</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Category Overview Cards */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-sm">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-gutter-sm">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`text-left rounded-lg border p-gutter-md transition-colors ${
              activeCategory === 'all'
                ? 'border-light-primary bg-light-primary/5'
                : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline text-title-md text-light-on-surface">
                Complete Index
              </span>
              <span className="font-mono text-mono-sm text-light-primary">
                {products.length} SKUs
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1 line-clamp-2">
              All architectural locks, window stays, hinges, and custom hardware lines.
            </p>
          </button>

          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            const active = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`text-left rounded-lg border p-gutter-md transition-colors ${
                  active
                    ? 'border-light-primary bg-light-primary/5'
                    : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline text-title-md text-light-on-surface truncate">
                    {cat.label}
                  </span>
                  <span className="font-mono text-mono-sm text-light-secondary shrink-0">
                    {count} SKU{count === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1 line-clamp-2">
                  {cat.description || `Architectural ${cat.label.toLowerCase()} engineered in India.`}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Toolbar: Search + Visual Grid / Technical Spec Sheet Toggle */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-lg pb-section flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
          <div className="relative flex items-center w-full sm:w-80">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search catalogue by SKU, spec, finish..."
              className="w-full rounded-full bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-gutter-md py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-sm sm:gap-gutter-md w-full sm:w-auto">
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              SHOWING {filteredProducts.length} CATALOGUE ENTRIES
            </span>
            <div
              className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex rounded-full bg-light-surface-container-low border border-light-outline-variant p-1"
              role="group"
              aria-label="Catalogue display mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap ${
                  viewMode === 'grid'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Visual</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('spec-sheet')}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap ${
                  viewMode === 'spec-sheet'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                <List className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Spec Schedule</span>
              </button>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <SearchX
              className="w-9 h-9 text-light-on-surface-variant"
              aria-hidden="true"
            />
            <h2 className="font-headline text-title-lg text-light-on-surface">
              No catalogue entries match your search
            </h2>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-2 px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Reset Catalogue Filter
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            {filteredProducts.map((product) => {
              const selectedVarId = selectedVariants[product.sku];
              const activeVariant =
                product.attributes.find((a) => a.id === selectedVarId) ??
                product.attributes[0];
              const displayImage = activeVariant?.variantImage || product.image;
              const activeLabel = activeVariant
                ? activeVariant.attributeName.toLowerCase() === 'finish'
                  ? activeVariant.attributeValue
                  : `${activeVariant.attributeName}: ${activeVariant.attributeValue}`
                : product.defaultFinish;
              const isAdded = recentlyAddedSku === product.sku;

              return (
                <article
                  key={product.sku}
                  className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden grid grid-cols-1 sm:grid-cols-12 transition-colors hover:border-light-primary"
                >
                  <Link
                    href={`/products/${product.sku}`}
                    className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto sm:min-h-[260px] bg-light-surface-container overflow-hidden group"
                  >
                    <HardwareImage
                      src={displayImage}
                      alt={`${product.name} — ${activeLabel}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 280px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-gutter-sm py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface">
                      {activeLabel}
                    </span>
                  </Link>

                  <div className="sm:col-span-7 p-gutter-lg flex flex-col justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm text-light-secondary">
                          {product.sku} · {product.categoryLabel.toUpperCase()}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          {product.footerMeta}
                        </span>
                      </div>
                      <h2 className="font-headline text-title-lg text-light-on-surface">
                        <Link
                          href={`/products/${product.sku}`}
                          className="hover:text-light-primary transition-colors"
                        >
                          {product.name}
                        </Link>
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        {product.description}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface bg-light-surface-container-low rounded-md px-3 py-1.5 border border-light-outline-variant mt-1">
                        {product.quickSpec}
                      </p>

                      {product.attributes.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {product.attributes.map((attr) => {
                            const selected = activeVariant?.id === attr.id;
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
                                  selected
                                    ? 'border-light-primary bg-light-primary/10 text-light-primary'
                                    : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
                                }`}
                              >
                                <span className="relative w-4 h-4 rounded-full overflow-hidden shrink-0">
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
                    </div>

                    <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-2">
                      <Link
                        href={`/products/${product.sku}`}
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        Full Specifications →
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleAdd(product)}
                        className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{isAdded ? 'Added' : 'Add to Quote'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Technical Spec Schedule — Cards on Mobile, Table on Desktop */
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden">
            {/* Mobile Compact Spec Schedule Cards */}
            <div className="md:hidden divide-y divide-light-outline-variant">
              {filteredProducts.map((product) => {
                const isAdded = recentlyAddedSku === product.sku;
                return (
                  <div key={`mob-${product.sku}`} className="p-gutter-md flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <div className="relative w-14 h-14 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container shrink-0">
                        <HardwareImage
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-mono-sm text-light-secondary block">
                          {product.sku} · {product.categoryLabel}
                        </span>
                        <Link
                          href={`/products/${product.sku}`}
                          className="font-label text-label-lg text-light-on-surface hover:text-light-primary block"
                        >
                          {product.name}
                        </Link>
                      </div>
                    </div>
                    <p className="font-mono text-mono-sm text-light-on-surface bg-light-surface-container-low rounded-md px-3 py-2 border border-light-outline-variant">
                      {product.quickSpec}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {product.footerMeta}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdd(product)}
                        className="inline-flex items-center gap-1.5 px-gutter-md py-2 min-h-[40px] rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isAdded ? 'Added' : 'Add to Quote'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Spec Schedule Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                    <th className="py-3 px-gutter-lg font-medium">Hardware Model &amp; SKU</th>
                    <th className="py-3 px-gutter-md font-medium">Category</th>
                    <th className="py-3 px-gutter-md font-medium">Specifications</th>
                    <th className="py-3 px-gutter-md font-medium">Available Variants</th>
                    <th className="py-3 px-gutter-lg font-medium text-right">Quotation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-md">
                  {filteredProducts.map((product) => {
                    const isAdded = recentlyAddedSku === product.sku;
                    return (
                      <tr
                        key={product.sku}
                        className="hover:bg-light-surface-container-low/50 transition-colors"
                      >
                        <td className="py-4 px-gutter-lg">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container shrink-0">
                              <HardwareImage
                                src={product.image}
                                alt={product.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <Link
                                href={`/products/${product.sku}`}
                                className="font-label text-label-lg text-light-on-surface hover:text-light-primary"
                              >
                                {product.name}
                              </Link>
                              <p className="font-mono text-mono-sm text-light-secondary">
                                {product.sku} · {product.footerMeta}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-gutter-md text-light-on-surface-variant whitespace-nowrap">
                          {product.categoryLabel}
                        </td>
                        <td className="py-4 px-gutter-md font-mono text-mono-sm text-light-on-surface">
                          {product.quickSpec}
                        </td>
                        <td className="py-4 px-gutter-md">
                          <div className="flex flex-wrap gap-1">
                            {(product.attributes.length > 0
                              ? product.attributes.map((a) => a.attributeValue)
                              : product.finishes
                            ).map((label, i) => (
                              <span
                                key={`${product.sku}-v-${i}`}
                                className="px-2 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface"
                              >
                                {label}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-gutter-lg text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleAdd(product)}
                            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isAdded ? 'Added' : 'Add to Quote'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Export Enquiry Footnote */}
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-headline text-title-md text-light-on-surface">
                Need Custom Export Quotations or OEM Branding?
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Add items to your Quote Tray and receive itemized INR, USD, EUR, GBP, or AED
                export pricing directly from our Indian manufacturing desk.
              </p>
            </div>
          </div>
          <Link
            href="/#quote-desk"
            className="w-full sm:w-auto text-center px-gutter-lg py-2.5 min-h-[44px] inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
          >
            Open Quote Desk
          </Link>
        </div>
      </section>
    </StorefrontShell>
  );
}
