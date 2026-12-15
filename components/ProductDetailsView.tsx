'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BadgeCheck, Minus, Plus, ShoppingCart, Truck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BRAND_IMAGES,
  FINISH_COLOR_CLASS,
  FinishName,
} from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { StorefrontShell } from '@/components/StorefrontShell';
import { HardwareImage } from '@/components/HardwareImage';

interface ProductDetailsViewProps {
  sku: string;
}

export function ProductDetailsView({ sku }: ProductDetailsViewProps) {
  const { products, addToTray } = useDeltaHardware();

  const product = useMemo(() => {
    const normalized = sku.toUpperCase();
    return (
      products.find((p) => p.sku.toUpperCase() === normalized) ?? products[0]
    );
  }, [products, sku]);

  const gallery = useMemo(() => {
    if (product.galleryImages && product.galleryImages.length > 0) {
      return product.galleryImages;
    }
    return [
      { src: product.image, alt: product.name },
      { src: BRAND_IMAGES.prodMortiseHandle, alt: 'Hardware detail profile' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
    ];
  }, [product]);

  const [activeThumbIdx, setActiveThumbIdx] = useState(0);
  const [selectedFinish, setSelectedFinish] = useState<FinishName>(product.defaultFinish);
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes[0] ?? '60mm Backset'
  );
  const [qty, setQty] = useState(10);
  const [activeTab, setActiveTab] = useState<'specs' | 'pricing' | 'cad'>('specs');
  const [addedToTrayFeedback, setAddedToTrayFeedback] = useState(false);
  const [quickAddedSku, setQuickAddedSku] = useState<string | null>(null);

  const activeImage = gallery[activeThumbIdx] ?? gallery[0];

  const tierLabel =
    qty >= 50
      ? 'DEALER CARTON (50+)'
      : qty >= 10
      ? 'CONTRACTOR TIER (10+)'
      : 'RETAIL PACK (1–9)';

  const matchingHardware = useMemo(() => {
    const others = products.filter((p) => p.sku !== product.sku);
    return others.slice(0, 3);
  }, [products, product.sku]);

  const handleAddConfigured = () => {
    addToTray({
      sku: product.sku,
      name: `${product.name} (${selectedSize})`,
      finish: selectedFinish,
      qty,
    });
    setAddedToTrayFeedback(true);
    window.setTimeout(() => setAddedToTrayFeedback(false), 1000);
  };

  const handleQuickAdd = (itemSku: string, itemName: string) => {
    addToTray({
      sku: itemSku,
      name: itemName,
      finish: 'Brushed Nickel',
      qty: 1,
    });
    setQuickAddedSku(itemSku);
    window.setTimeout(() => {
      setQuickAddedSku((curr) => (curr === itemSku ? null : curr));
    }, 900);
  };

  return (
    <StorefrontShell activePage="catalogue">
      {/* Breadcrumb Bar */}
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin pt-gutter-lg pb-gutter-sm">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-gutter-xs font-mono text-mono-sm text-light-on-surface-variant"
        >
          <Link
            href="/#catalogue"
            className="inline-flex items-center gap-1 hover:text-light-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Catalogue</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span>{product.categoryLabel}</span>
          <span aria-hidden="true">/</span>
          <span className="text-light-on-surface">{product.sku}</span>
        </nav>
      </div>

      {/* Product Detail Hero Split */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Gallery Stage */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <div className="relative rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant aspect-[4/3]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${product.sku}-${activeThumbIdx}`}
                  initial={{ opacity: 0.45, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.4 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-full h-full"
                >
                  <HardwareImage
                    src={activeImage.src}
                    alt={activeImage.alt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
              <span className="absolute top-4 left-4 px-gutter-md py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface">
                {selectedFinish}
              </span>
              <span className="absolute top-4 right-4 px-gutter-md py-1.5 rounded-full bg-light-secondary text-light-on-secondary font-mono text-mono-sm">
                {product.badgeText ?? 'ANSI GRADE 1'}
              </span>
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-3 gap-gutter-md">
              {gallery.map((thumb, idx) => {
                const active = idx === activeThumbIdx;
                return (
                  <button
                    key={`${thumb.alt}-${idx}`}
                    type="button"
                    onClick={() => setActiveThumbIdx(idx)}
                    className={`relative rounded-lg overflow-hidden bg-light-surface-container aspect-[4/3] transition-transform hover:-translate-y-0.5 ${
                      active
                        ? 'border-2 border-light-primary'
                        : 'border border-light-outline-variant'
                    }`}
                  >
                    <HardwareImage
                      src={thumb.src}
                      alt={thumb.alt}
                      fill
                      sizes="(max-width: 768px) 33vw, 220px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Configuration & Quote Panel */}
          <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">
                SKU: {product.sku} · {product.stockStatus.toUpperCase()}
              </span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                {product.name}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty mt-1">
                {product.description}
              </p>
            </div>

            {/* Finish Selector */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-lg text-light-on-surface">
                  PVD Finish
                </span>
                <span className="font-mono text-mono-sm text-light-primary">
                  {selectedFinish}
                </span>
              </div>
              <div className="flex items-center gap-gutter-md">
                {product.finishes.map((finish) => {
                  const active = finish === selectedFinish;
                  return (
                    <button
                      key={finish}
                      type="button"
                      aria-label={finish}
                      onClick={() => setSelectedFinish(finish)}
                      className={`w-9 h-9 rounded-full ${FINISH_COLOR_CLASS[finish]} transition-transform hover:scale-110 ${
                        active
                          ? 'ring-2 ring-offset-2 ring-light-primary'
                          : 'ring-1 ring-light-outline-variant'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Backset / Size Selector */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface">
                Backset &amp; Cylinder Size
              </span>
              <div
                className="flex flex-wrap gap-gutter-xs"
                role="group"
                aria-label="Select backset size"
              >
                {product.sizes.map((size) => {
                  const active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSize(size)}
                      className={`px-gutter-md py-2 rounded-full font-mono text-mono-sm transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-high'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Tier Indicator */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-light-on-surface">
                  Quantity (Sets)
                </span>
                <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm">
                  {tierLabel}
                </span>
              </div>
              <div className="flex items-center gap-gutter-md">
                <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full hover:bg-light-surface-container-high flex items-center justify-center text-light-on-surface"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-12 text-center font-mono text-title-md tabular-nums text-light-on-surface">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className="w-9 h-9 rounded-full hover:bg-light-surface-container-high flex items-center justify-center text-light-on-surface"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddConfigured}
                  className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform duration-150 whitespace-nowrap"
                >
                  <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{addedToTrayFeedback ? 'Added to Tray' : 'Add to Quote Tray'}</span>
                </button>
              </div>
            </div>

            {/* Trust Guarantees */}
            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <div className="flex items-center gap-gutter-xs text-body-md text-light-on-surface-variant">
                <BadgeCheck className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                <span>5-Yr Warranty</span>
              </div>
              <div className="flex items-center gap-gutter-xs text-body-md text-light-on-surface-variant">
                <Truck className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                <span>48h Dispatch</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specs, Bulk Pricing & CAD Tabs */}
      <section className="bg-light-surface-container-low border-y border-light-outline-variant py-section">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-lg">
          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            role="tablist"
            aria-label="Product technical information"
          >
            {(
              [
                { id: 'specs', label: 'Specifications' },
                { id: 'pricing', label: 'Bulk Tier Pricing' },
                { id: 'cad', label: 'Installation & Dimensions' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-gutter-lg py-2.5 rounded-full font-label text-label-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-high'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'specs' && (
            <div
              role="tabpanel"
              className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"
            >
              <div className="flex flex-col gap-gutter-sm">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Mechanical &amp; Material Specs
                </h2>
                <div className="divide-y divide-light-outline-variant">
                  {product.mechanicalSpecs.map((row) => (
                    <div key={row.label} className="py-3 flex justify-between gap-4">
                      <span className="text-body-md text-light-on-surface-variant">
                        {row.label}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface text-right">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Finish &amp; Durability
                </h2>
                <div className="divide-y divide-light-outline-variant">
                  {product.durabilitySpecs.map((row) => (
                    <div key={row.label} className="py-3 flex justify-between gap-4">
                      <span className="text-body-md text-light-on-surface-variant">
                        {row.label}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface text-right">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div
              role="tabpanel"
              className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"
            >
              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-secondary">
                  1 – 9 SETS · RETAIL
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Homeowner Pack
                </h3>
                <p className="text-body-md text-light-on-surface-variant">
                  Individual boxed sets with template &amp; mounting screws. Dispatched in 24h.
                </p>
              </div>
              <div className="rounded-lg bg-light-surface-container-low border border-light-primary p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-primary">
                  10 – 49 SETS · PROJECT
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Contractor Slab
                </h3>
                <p className="text-body-md text-light-on-surface-variant">
                  12% volume discount, matched keying options, and site-wise carton labeling.
                </p>
              </div>
              <div className="rounded-lg bg-light-inverse-surface text-light-inverse-on-surface p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-inverse-primary">
                  50+ SETS · WHOLESALE
                </span>
                <h3 className="font-headline text-headline-md text-light-inverse-on-surface">
                  Dealer Carton Rate
                </h3>
                <p className="text-body-md text-light-inverse-on-surface/90">
                  Maximum wholesale margin, showroom display mount included, 48h freight dispatch.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'cad' && (
            <div
              role="tabpanel"
              className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg"
            >
              <div className="flex flex-col gap-gutter-xs max-w-xl">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Mortise Pocket &amp; Cut-Out Dimensions
                </h2>
                <p className="text-body-md text-light-on-surface-variant">{product.cutoutNotes}</p>
              </div>
              <Link
                href="/#quote-desk"
                className="px-gutter-lg py-3 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg shrink-0 hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                Request CAD / DXF Pack
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Matching Hardware Row */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-end justify-between gap-gutter-md">
            <div>
              <span className="font-mono text-mono-sm text-light-secondary">
                COMPLETE THE OPENING
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface mt-1">
                Matching Window Stays &amp; Hinges
              </h2>
            </div>
            <Link
              href="/#catalogue"
              className="font-label text-label-lg text-light-primary hover:underline whitespace-nowrap"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {matchingHardware.map((item) => {
              const added = quickAddedSku === item.sku;
              return (
                <article
                  key={item.sku}
                  className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <Link
                      href={`/products/${item.sku}`}
                      className="block relative w-full aspect-[4/3] overflow-hidden bg-light-surface-container"
                    >
                      <HardwareImage
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </Link>
                    <div className="p-gutter-lg">
                      <span className="font-mono text-mono-sm text-light-secondary">
                        {item.subtitleTag}
                      </span>
                      <h3 className="font-headline text-title-lg text-light-on-surface mt-1">
                        <Link
                          href={`/products/${item.sku}`}
                          className="hover:text-light-primary transition-colors"
                        >
                          {item.name}
                        </Link>
                      </h3>
                    </div>
                  </div>
                  <footer className="px-gutter-lg pb-gutter-lg flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {item.footerMeta}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(item.sku, item.name)}
                      className="px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap"
                    >
                      {added ? 'Added' : '+ Add to Quote'}
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
