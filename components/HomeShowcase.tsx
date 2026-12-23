'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AppWindow,
  ArrowRight,
  Award,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  Globe,
  Home,
  Layers,
  Lock,
  Mail,
  Palette,
  Phone,
  Search,
  SearchX,
  Send,
  Shield,
  ShoppingCart,
  SlidersHorizontal,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BRAND_IMAGES,
  buildEmailHref,
  buildPhoneHref,
  FINISH_COLOR_CLASS,
  FinishName,
  HardwareProduct,
  ProductCategory,
} from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { StorefrontShell } from '@/components/StorefrontShell';
import { HardwareImage } from '@/components/HardwareImage';
import {
  MotionItem,
  MotionReveal,
  MotionStagger,
  PRECISION_EASE,
} from '@/components/MotionReveal';

interface HeroSpotlight {
  tabLabel: string;
  img: string;
  skuBadge: string;
  title: string;
  productName: string;
  sku: string;
}

const HERO_SPOTLIGHTS: HeroSpotlight[] = [
  {
    tabLabel: 'Mortise Lock DH-M90',
    img: BRAND_IMAGES.heroMortiseLock,
    skuBadge: 'DH-M90 · SOLID FORGED BRASS',
    title: 'Delta Sovereign Mortise Lock',
    productName: 'Delta Sovereign Mortise Lock',
    sku: 'DH-M90',
  },
  {
    tabLabel: 'Window Stay W-180',
    img: BRAND_IMAGES.prodWindowStay,
    skuBadge: 'DH-W180 · 304 GRADE STAINLESS',
    title: 'Apex Friction Window Stay W-180',
    productName: 'Apex Window Stay W-180',
    sku: 'DH-W180',
  },
  {
    tabLabel: 'Smart Deadbolt D-402',
    img: BRAND_IMAGES.prodSmartDeadbolt,
    skuBadge: 'DH-D402 · ANSI GRADE 1 KEYPAD',
    title: 'Delta Pro Smart Deadbolt D-402',
    productName: 'Delta Pro Deadbolt D-402',
    sku: 'DH-D402',
  },
];

const MARQUEE_ITEMS = [
  { icon: Globe, label: 'EXPORTING FROM INDIA WORLDWIDE' },
  { icon: BadgeCheck, label: '304 STAINLESS STEEL TRACKS' },
  { icon: Lock, label: 'ANSI GRADE 1 SECURITY' },
  { icon: AppWindow, label: '50,000-CYCLE FRICTION STAYS' },
  { icon: Palette, label: 'MATCHED PVD FINISHES' },
];

const EXPORT_MARKETS = [
  {
    region: 'Middle East & GCC',
    countries: 'UAE · Saudi Arabia · Qatar · Oman',
    standard: '500h Coastal PVD Rated',
    detail:
      'High-salinity coastal finish protection engineered for luxury villas, hospitality towers, and desert climates.',
  },
  {
    region: 'Europe & United Kingdom',
    countries: 'UK · Germany · France · Netherlands',
    standard: 'EN & Euro-Profile 85mm',
    detail:
      'Precision Euro-cylinder mortise locksets and 3D concealed hinges calibrated to European door frame profiles.',
  },
  {
    region: 'North America',
    countries: 'United States · Canada',
    standard: 'ANSI / BHMA Grade 1',
    detail:
      'Heavy-duty deadbolts, anti-drill cylinders, and solid-forged lever locksets tested for 200,000+ cycles.',
  },
  {
    region: 'Africa & Indian Ocean',
    countries: 'Kenya · South Africa · Nigeria · Mauritius',
    standard: 'SS 304 Monsoon & Wind-Lock',
    detail:
      'Corrosion-proof 304 stainless steel friction window stays and multi-point casement hardware built for longevity.',
  },
  {
    region: 'Asia-Pacific & Australia',
    countries: 'Australia · Singapore · Malaysia · New Zealand',
    standard: 'ASTM B117 Verified',
    detail:
      'Matched architectural suites in Matte Black, Satin Brass, and Brushed Nickel for modern timber and aluminium openings.',
  },
  {
    region: 'OEM & Private Label',
    countries: 'Global Distributors & Hardware Brands',
    standard: 'Custom Laser Marking',
    detail:
      'Direct-from-India manufacturer partnerships with bespoke brand engraving, custom PVD runs, and technical spec kits.',
  },
];

export function HomeShowcase() {
  const { categories, products, contactSettings, addToTray, submitInlineQuote } = useDeltaHardware();

  // Hero Carousel State
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroHovered, setHeroHovered] = useState(false);
  const [heroAdded, setHeroAdded] = useState(false);

  useEffect(() => {
    if (heroHovered) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SPOTLIGHTS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroHovered]);

  const activeSpotlight = HERO_SPOTLIGHTS[heroIdx];

  // Catalogue Filter & Search State
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, FinishName>>({});
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [expandedSpecs, setExpandedSpecs] = useState<Record<string, boolean>>({});
  const [recentlyAddedSku, setRecentlyAddedSku] = useState<string | null>(null);

  // Direct Quote Desk Form
  const [deskName, setDeskName] = useState('');
  const [deskContact, setDeskContact] = useState('');
  const [deskRequirement, setDeskRequirement] = useState('');
  const [deskSubmitting, setDeskSubmitting] = useState(false);
  const [deskError, setDeskError] = useState<string | null>(null);
  const [deskSubmittedId, setDeskSubmittedId] = useState<string | null>(null);

  const catalogueProducts = useMemo(
    () => products.filter((p) => p.showInCatalogueGrid),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogueProducts.filter((prod) => {
      const catMatch = activeCategory === 'all' || prod.category === activeCategory;
      const textMatch =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.sku.toLowerCase().includes(q) ||
        prod.description.toLowerCase().includes(q) ||
        prod.categoryLabel.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [catalogueProducts, activeCategory, searchQuery]);

  const handleHeroAddToQuote = () => {
    addToTray({
      sku: activeSpotlight.sku,
      name: activeSpotlight.productName,
      finish: 'Matte Black',
      qty: 1,
    });
    setHeroAdded(true);
    window.setTimeout(() => setHeroAdded(false), 900);
  };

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

  const handleDeskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskName.trim() || !deskContact.trim()) return;
    setDeskError(null);
    setDeskSubmitting(true);
    try {
      const refId = await submitInlineQuote(deskName, deskContact, deskRequirement);
      setDeskSubmittedId(refId);
      setDeskName('');
      setDeskContact('');
      setDeskRequirement('');
    } catch (err) {
      setDeskError(
        err instanceof Error ? err.message : 'Unable to send quote request.'
      );
    } finally {
      setDeskSubmitting(false);
    }
  };

  return (
    <StorefrontShell activePage="home">
      {/* Editorial Dark-Contrast Hero Showcase */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin pt-gutter-md md:pt-gutter-lg pb-gutter-lg md:pb-gutter-xl">
        <motion.div
          initial={{ opacity: 0.9, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: PRECISION_EASE }}
          className="relative bg-light-inverse-surface text-light-inverse-on-surface rounded-xl p-gutter-md sm:p-gutter-lg md:p-gutter-xl lg:p-12 lg:min-h-[680px] grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center overflow-hidden"
        >
          {/* Ambient radial crimson sheen inside dark hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-light-primary/15 blur-3xl"
          />
          {/* Hero Interactive Carousel Stage — FIRST on mobile, RIGHT on desktop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: PRECISION_EASE }}
            className="relative z-10 order-1 lg:order-2 lg:col-span-6 w-full"
          >
            <div
              onMouseEnter={() => setHeroHovered(true)}
              onMouseLeave={() => setHeroHovered(false)}
              className="relative rounded-lg overflow-hidden bg-light-surface-container border border-light-outline-variant group"
            >
              <Link
                href={`/products/${activeSpotlight.sku}`}
                className="block relative w-full h-[340px] sm:h-[460px] lg:h-[580px] overflow-hidden"
                aria-label={`View details for ${activeSpotlight.title}`}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSpotlight.sku}
                    initial={{ opacity: 0.35, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.35, scale: 0.99 }}
                    transition={{ duration: 0.45, ease: PRECISION_EASE }}
                    className="relative w-full h-full"
                  >
                    <HardwareImage
                      src={activeSpotlight.img}
                      alt={activeSpotlight.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </Link>

              {/* Top Slide Counter & Controls */}
              <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between gap-gutter-sm pointer-events-none">
                <span className="pointer-events-auto px-gutter-sm py-1 rounded-full bg-light-inverse-surface/85 text-light-inverse-on-surface font-mono text-mono-sm tabular-nums">
                  0{heroIdx + 1} / 0{HERO_SPOTLIGHTS.length}
                </span>
                <div className="pointer-events-auto flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIdx(
                        (prev) => (prev - 1 + HERO_SPOTLIGHTS.length) % HERO_SPOTLIGHTS.length
                      )
                    }
                    aria-label="Previous featured hardware"
                    className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-light-surface-container-lowest/90 text-light-on-surface border border-light-outline-variant hover:bg-light-primary hover:text-light-on-primary transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIdx((prev) => (prev + 1) % HERO_SPOTLIGHTS.length)}
                    aria-label="Next featured hardware"
                    className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-light-surface-container-lowest/90 text-light-on-surface border border-light-outline-variant hover:bg-light-primary hover:text-light-on-primary transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Bottom Overlay Card + Dots */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex flex-col gap-gutter-xs">
                <div className="bg-light-surface-container-lowest/95 backdrop-blur-sm text-light-on-surface rounded-lg border border-light-outline-variant p-3 sm:p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-gutter-md">
                  <Link href={`/products/${activeSpotlight.sku}`} className="min-w-0 group/link">
                    <span className="font-mono text-mono-sm text-light-secondary block truncate">
                      {activeSpotlight.skuBadge}
                    </span>
                    <p className="font-headline text-title-md text-light-on-surface text-balance group-hover/link:text-light-primary transition-colors">
                      {activeSpotlight.title}
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={handleHeroAddToQuote}
                    className="w-full sm:w-auto px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors shrink-0 whitespace-nowrap text-center"
                  >
                    {heroAdded ? 'Added' : '+ Add to Quote'}
                  </button>
                </div>

                <div className="flex items-center justify-center gap-2 pt-1" role="tablist" aria-label="Carousel slides">
                  {HERO_SPOTLIGHTS.map((item, idx) => {
                    const active = idx === heroIdx;
                    return (
                      <button
                        key={item.sku}
                        type="button"
                        aria-label={`Slide ${idx + 1}`}
                        aria-current={active ? 'true' : 'false'}
                        onClick={() => setHeroIdx(idx)}
                        className={`h-2 rounded-full transition-all duration-150 ${
                          active
                            ? 'w-6 bg-light-primary'
                            : 'w-2 bg-light-surface-container-lowest/75 hover:bg-light-surface-container-lowest'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
              {/* Auto-advance progress line */}
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-light-inverse-surface/20 overflow-hidden"
              >
                {!heroHovered && (
                  <motion.div
                    key={`${activeSpotlight.sku}-${heroIdx}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 4.5, ease: 'linear' }}
                    className="h-full w-full bg-light-primary origin-left"
                  />
                )}
              </div>
            </div>
          </motion.div>

          {/* Hero Copy & Controls — SECOND on mobile, LEFT on desktop */}
          <div className="relative z-10 order-2 lg:order-1 lg:col-span-6 flex flex-col gap-gutter-md sm:gap-gutter-lg items-start">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-gutter-xs px-3 sm:px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary max-w-full"
            >
              <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-mono text-mono-sm truncate">
                MADE IN INDIA · EXPORTING WORLDWIDE
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="font-headline text-display-lg-mobile md:text-display-lg text-light-inverse-on-surface text-balance"
            >
              Hardware Engineered to Outlast the Door.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="font-body text-body-md sm:text-body-lg text-light-inverse-on-surface/90 max-w-prose text-pretty"
            >
              Solid-forged mortise locks, 304 stainless friction window stays, and 3D concealed
              hinges—manufactured in India and exported globally in matched PVD finishes for homes,
              towers, and international distributors.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.2, ease: PRECISION_EASE }}
              className="w-full sm:w-auto grid grid-cols-1 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap items-center gap-gutter-sm sm:gap-gutter-md"
            >
              <Link
                href="/catalogue"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-all duration-150 hover:bg-light-primary-container hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
              >
                <span>Browse Catalogue</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 min-h-[44px] rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg transition-all duration-150 hover:bg-light-surface-container hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
              >
                <span>All Products</span>
              </Link>
            </motion.div>

            {/* Interactive Hero Product Switcher Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: PRECISION_EASE }}
              className="w-full pt-gutter-md border-t border-light-on-surface-variant flex flex-col gap-gutter-sm"
            >
              <span className="font-mono text-mono-sm text-light-inverse-primary">
                FEATURED SPOTLIGHT — TAP TO PREVIEW
              </span>
              <div
                className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-gutter-xs pb-1 -mx-1 px-1"
                role="tablist"
                aria-label="Featured hardware spotlight"
              >
                {HERO_SPOTLIGHTS.map((item, idx) => {
                  const active = idx === heroIdx;
                  return (
                    <button
                      key={item.sku}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setHeroIdx(idx)}
                      className={`relative px-gutter-md py-2 min-h-[40px] rounded-full font-label text-label-sm transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'text-light-on-surface'
                          : 'bg-light-on-surface-variant text-light-inverse-on-surface hover:bg-light-primary hover:text-light-on-primary'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-spotlight-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-light-surface-container-lowest"
                        />
                      )}
                      <span className="relative z-10">{item.tabLabel}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Continuous Engineering Marquee */}
      <div
        className="bg-light-surface-container-high border-y border-light-outline-variant py-3 overflow-hidden"
        aria-label="Material and testing highlights"
      >
        <div className="marquee-track items-center gap-gutter-xl">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              className="flex items-center gap-gutter-xl pr-gutter-xl shrink-0"
              aria-hidden={dupIdx === 1}
            >
              {MARQUEE_ITEMS.map((item) => {
                const IconComp = item.icon;
                return (
                  <span
                    key={`${dupIdx}-${item.label}`}
                    className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-light-on-surface whitespace-nowrap"
                  >
                    <IconComp className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                    {item.label}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Bento Collections Strip */}
      <section id="collections" className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section">
        <div className="flex flex-col gap-gutter-lg">
          <MotionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div>
              <span className="font-mono text-mono-sm text-light-secondary">CORE PRODUCT LINES</span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface mt-1">
                Curated by Opening Type
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Jump straight to door locksets, casement window stays, or concealed architectural hinges.
            </p>
          </MotionReveal>

          <MotionStagger className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md sm:gap-gutter-lg items-stretch">
            {/* Bento Card 1: Door Security */}
            <MotionItem className="flex">
            <a
              href="#catalogue"
              onClick={() => setActiveCategory('locks')}
              className="group w-full bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md sm:p-gutter-lg grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-center transition-all duration-200 hover:-translate-y-1 hover:border-light-primary hover:shadow-lg"
            >
              <div className="order-2 sm:order-1 sm:col-span-7 flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-primary">
                  DOOR SECURITY · 18 MODELS
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Mortise &amp; Smart Locks
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Keypad deadbolts and forged lever locksets with silent-latch bodies.
                </p>
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary mt-2">
                  Filter Door Locks{' '}
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
              <div className="order-1 sm:order-2 relative sm:col-span-5 rounded-md overflow-hidden bg-light-surface-container aspect-[16/10] sm:aspect-[4/3]">
                <HardwareImage
                  src={BRAND_IMAGES.prodMortiseHandle}
                  alt="Matte black mortise door handle"
                  fill
                  sizes="(max-width: 768px) 100vw, 240px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </a>
            </MotionItem>

            {/* Bento Card 2: Window Precision */}
            <MotionItem className="flex">
            <a
              href="#catalogue"
              onClick={() => setActiveCategory('stays')}
              className="group w-full bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md sm:p-gutter-lg grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-center transition-all duration-200 hover:-translate-y-1 hover:border-light-primary hover:shadow-lg"
            >
              <div className="order-2 sm:order-1 sm:col-span-7 flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-secondary">
                  WINDOW PRECISION · 24 MODELS
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Window Stays &amp; Handles
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  304 stainless friction stays and multi-point casement locks for uPVC &amp; timber.
                </p>
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-secondary mt-2">
                  Filter Window Stays{' '}
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
              <div className="order-1 sm:order-2 relative sm:col-span-5 rounded-md overflow-hidden bg-light-surface-container aspect-[16/10] sm:aspect-[4/3]">
                <HardwareImage
                  src={BRAND_IMAGES.prodWindowStay}
                  alt="304 stainless steel friction window stay"
                  fill
                  sizes="(max-width: 768px) 100vw, 240px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </a>
            </MotionItem>
          </MotionStagger>
        </div>
      </section>

      {/* Interactive Product Catalogue */}
      <section
        id="catalogue"
        className="bg-light-surface-container-low border-y border-light-outline-variant py-section"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
          <MotionReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">
                INTERACTIVE CATALOGUE
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                Select Finish, Inspect Specs &amp; Quote
              </h2>
            </div>

            <div className="w-full lg:w-80">
              <label className="flex flex-col gap-gutter-xs">
                <span className="sr-only">Search hardware catalogue</span>
                <div className="relative flex items-center">
                  <Search
                    aria-hidden="true"
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                  />
                  <input
                    id="catalogue-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search locks, stays, SKU..."
                    className="w-full rounded-full bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </label>
            </div>
          </MotionReveal>

          {/* Dynamic Filter Chips */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md">
            <div
              className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm pb-1 -mx-gutter-md px-gutter-md sm:mx-0 sm:px-0 sm:pb-0"
              role="group"
              aria-label="Filter hardware by category"
            >
              {[
                { slug: 'all', label: 'All Hardware' },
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
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-gutter-sm sm:gap-gutter-md">
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                SHOWING {filteredProducts.length} OF {catalogueProducts.length} MODELS
              </span>
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary hover:underline whitespace-nowrap"
              >
                <span>Browse Catalogue</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 3-Column Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {filteredProducts.map((product) => {
                const currentFinish = selectedFinishes[product.sku] ?? product.defaultFinish;
                const selectedVariantId = selectedVariants[product.sku];
                const activeVariant =
                  product.attributes.find((a) => a.id === selectedVariantId) ??
                  product.attributes.find(
                    (a) => a.attributeValue.toLowerCase() === currentFinish.toLowerCase()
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
                  <motion.article
                    key={product.sku}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.45, ease: PRECISION_EASE }}
                    className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1.5 hover:border-light-primary hover:shadow-lg"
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
                          <h3 className="font-headline text-title-lg text-light-on-surface mt-1">
                            <Link
                              href={`/products/${product.sku}`}
                              className="hover:text-light-primary transition-colors"
                            >
                              {product.name}
                            </Link>
                          </h3>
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
                                        a.attributeValue.toLowerCase() === fin.toLowerCase()
                                    );
                                    setSelectedVariants((prev) => ({
                                      ...prev,
                                      [product.sku]: matchingAttr ? matchingAttr.id : '',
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
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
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
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <SearchX className="w-9 h-9 text-light-on-surface-variant" aria-hidden="true" />
              <h3 className="font-headline text-title-lg text-light-on-surface">
                No matching hardware found
              </h3>
              <p className="text-body-md text-light-on-surface-variant">
                Reset filters to view all DELTAHARDWARE locks and window stays.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-2 px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Show All Hardware
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Signature Engineering Feature Section */}
      <section
        id="features"
        className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section border-b border-light-outline-variant"
      >
        <div className="flex flex-col gap-gutter-xl">
          <MotionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div>
              <span className="font-mono text-mono-sm text-light-primary">
                ENGINEERED ADVANTAGE
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface mt-1 text-balance">
                Precision Hardware Built for Heavy Daily Cycles
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
              Every mortise lock, friction window stay, and concealed hinge is CNC-machined in
              India and salt-spray tested to international architectural standards.
            </p>
          </MotionReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            {/* Left Feature Spotlight Visual */}
            <MotionReveal className="lg:col-span-5 bg-light-inverse-surface text-light-inverse-on-surface rounded-xl overflow-hidden flex flex-col justify-between">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <HardwareImage
                  src={BRAND_IMAGES.aboutFinishes}
                  alt="DELTAHARDWARE matched PVD finishes on locks and window stays"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover transition-transform duration-300 hover:scale-105"
                />
              </div>
              <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-light-inverse-primary">
                    LAB VERIFIED · ASTM B117
                  </span>
                  <h3 className="font-headline text-headline-md text-light-inverse-on-surface text-balance">
                    500-Hour Coastal &amp; Monsoon Protection
                  </h3>
                  <p className="font-body text-body-md text-light-inverse-on-surface/90 text-pretty">
                    Vacuum-bonded PVD finishes and 304 stainless steel tracks prevent pitting,
                    tarnish, and hinge sag across humid coastal projects.
                  </p>
                </div>
                <div className="pt-gutter-sm flex items-center justify-between gap-gutter-sm border-t border-light-on-surface-variant">
                  <span className="font-mono text-mono-sm text-light-inverse-on-surface">
                    5-YR MECHANICAL WARRANTY
                  </span>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-1 font-label text-label-lg text-light-inverse-primary hover:underline"
                  >
                    <span>Finish Lab</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </MotionReveal>

            {/* Right 2x2 Feature Grid */}
            <MotionStagger className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
              <MotionItem className="flex">
              <article className="w-full bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md transition-all duration-200 hover:-translate-y-1 hover:border-light-primary hover:shadow-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-mono-sm text-light-secondary">ANSI GRADE 1</span>
                </div>
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    Anti-Drill Steel Core
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1 text-pretty">
                    Hardened deadbolt throws and silent-latch mortise bodies engineered for main
                    entry and commercial doors.
                  </p>
                </div>
              </article>
              </MotionItem>

              <MotionItem className="flex">
              <article className="w-full bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md transition-all duration-200 hover:-translate-y-1 hover:border-light-primary hover:shadow-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="w-11 h-11 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                    <AppWindow className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-mono-sm text-light-secondary">50,000 CYCLES</span>
                </div>
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    Wind-Lock Friction Stays
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1 text-pretty">
                    Brass-shoe 4-bar window stays hold heavy double-glazed casement sashes steady
                    without slamming.
                  </p>
                </div>
              </article>
              </MotionItem>

              <MotionItem className="flex">
              <article className="w-full bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md transition-all duration-200 hover:-translate-y-1 hover:border-light-primary hover:shadow-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="w-11 h-11 rounded-full bg-light-surface-container-highest text-light-on-surface flex items-center justify-center shrink-0">
                    <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-mono-sm text-light-secondary">3-AXIS ±3MM</span>
                </div>
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    3D Concealed Adjustment
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1 text-pretty">
                    Fine-tune door height, depth, and lateral gap after installation with a single
                    hex key—zero visible barrels.
                  </p>
                </div>
              </article>
              </MotionItem>

              <MotionItem className="flex">
              <article className="w-full bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md transition-all duration-200 hover:-translate-y-1 hover:border-light-primary hover:shadow-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                    <Palette className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-mono-sm text-light-secondary">UNIFIED PVD</span>
                </div>
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    Batch-Matched Finishes
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1 text-pretty">
                    Matte Black, Satin Brass, and Brushed Nickel calibrated identically across every
                    lock, stay, and hinge.
                  </p>
                </div>
              </article>
              </MotionItem>
            </MotionStagger>
          </div>
        </div>
      </section>

      {/* Engineering & Audience Standards */}
      <section id="engineering" className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section">
        <MotionStagger className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <MotionItem className="h-full">
          <div className="bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm h-full transition-all duration-200 hover:-translate-y-1 hover:border-light-primary">
            <div className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
              <Home className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-headline text-title-lg text-light-on-surface mt-1">
              Homeowners &amp; Designers
            </h3>
            <p className="text-body-md text-light-on-surface-variant text-pretty">
              Matched PVD finish sets across locks, window stays, and hinges with 5-year mechanical
              coverage.
            </p>
          </div>
          </MotionItem>

          <MotionItem className="h-full">
          <div className="bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm h-full transition-all duration-200 hover:-translate-y-1 hover:border-light-primary">
            <div className="w-11 h-11 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-headline text-title-lg text-light-on-surface mt-1">
              Builders &amp; Architects
            </h3>
            <p className="text-body-md text-light-on-surface-variant text-pretty">
              CAD/DXF templates, master-key schedules, and ANSI Grade 1 compliance for multi-unit
              projects.
            </p>
          </div>
          </MotionItem>

          <MotionItem className="h-full">
          <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-lg p-gutter-lg flex flex-col gap-gutter-sm h-full transition-transform duration-200 hover:-translate-y-1">
            <div className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
              <Globe className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-headline text-title-lg text-light-inverse-on-surface mt-1">
              Global Importers &amp; Dealers
            </h3>
            <p className="text-body-md text-light-inverse-on-surface/90 text-pretty">
              Direct-from-India export pricing, OEM branding options, showroom display boards, and
              tiered wholesale slabs for international distributors.
            </p>
          </div>
          </MotionItem>
        </MotionStagger>
      </section>

      {/* Global Exports from India Section */}
      <section
        id="exports"
        aria-labelledby="exports-heading"
        className="bg-light-inverse-surface text-light-inverse-on-surface py-section"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
          <MotionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-end">
            <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
              <span className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-light-inverse-primary">
                <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>MANUFACTURED IN INDIA · EXPORTING GLOBALLY</span>
              </span>
              <h2
                id="exports-heading"
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-inverse-on-surface text-balance"
              >
                Indian Architectural Hardware Engineered for World Markets
              </h2>
              <p className="font-body text-body-lg text-light-inverse-on-surface/85 max-w-prose text-pretty">
                From our precision forging and CNC machining facilities in India, DELTAHARDWARE
                exports certified locks, 304 stainless window stays, and concealed hinges to
                architectural distributors, commercial builders, and OEM partners worldwide.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-3 gap-2 sm:gap-gutter-sm pt-gutter-md lg:pt-0 border-t lg:border-t-0 border-light-on-surface-variant">
              <div className="rounded-lg border border-light-on-surface-variant p-3 sm:p-gutter-md flex flex-col gap-1">
                <span className="font-headline text-title-lg sm:text-headline-md text-light-inverse-on-surface tabular-nums">
                  25+
                </span>
                <span className="font-mono text-[11px] sm:text-mono-sm text-light-inverse-primary">
                  COUNTRIES
                </span>
              </div>
              <div className="rounded-lg border border-light-on-surface-variant p-3 sm:p-gutter-md flex flex-col gap-1">
                <span className="font-headline text-title-lg sm:text-headline-md text-light-inverse-on-surface tabular-nums">
                  100%
                </span>
                <span className="font-mono text-[11px] sm:text-mono-sm text-light-inverse-primary">
                  MADE IN INDIA
                </span>
              </div>
              <div className="rounded-lg border border-light-on-surface-variant p-3 sm:p-gutter-md flex flex-col gap-1">
                <span className="font-headline text-title-lg sm:text-headline-md text-light-inverse-on-surface tabular-nums">
                  OEM
                </span>
                <span className="font-mono text-[11px] sm:text-mono-sm text-light-inverse-primary">
                  PRIVATE LABEL
                </span>
              </div>
            </div>
          </MotionReveal>

          {/* Export Regions Grid */}
          <MotionStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md" staggerDelay={0.06}>
            {EXPORT_MARKETS.map((market) => (
              <MotionItem key={market.region} className="h-full">
                <article
                  className="h-full rounded-lg border border-light-on-surface-variant bg-light-surface-container-lowest/5 p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary hover:-translate-y-1 transition-all duration-200"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-light-inverse-primary">
                      {market.standard}
                    </span>
                    <h3 className="font-headline text-title-lg text-light-inverse-on-surface">
                      {market.region}
                    </h3>
                    <p className="font-mono text-mono-sm text-light-inverse-on-surface/75">
                      {market.countries}
                    </p>
                  </div>
                  <p className="font-body text-body-md text-light-inverse-on-surface/85 text-pretty">
                    {market.detail}
                  </p>
                </article>
              </MotionItem>
            ))}
          </MotionStagger>

          {/* Export Capability Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-on-surface-variant">
            <div className="flex items-start gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-md text-light-inverse-on-surface">
                  International Compliance
                </h3>
                <p className="font-body text-body-md text-light-inverse-on-surface/80">
                  ANSI / BHMA Grade 1, Euro-profile dimensions, and 500-hour ASTM B117 coastal
                  salt-spray verification.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-md text-light-inverse-on-surface">
                  OEM &amp; Custom Finish Runs
                </h3>
                <p className="font-body text-body-md text-light-inverse-on-surface/80">
                  Private-label laser engraving, custom architectural PVD tones, and branded
                  display boards for overseas showrooms.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface flex items-center justify-center shrink-0">
                <FileCheck2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-md text-light-inverse-on-surface">
                  Dedicated India Export Desk
                </h3>
                <p className="font-body text-body-md text-light-inverse-on-surface/80">
                  Direct factory quotations, HS code compliance, material test certificates, and
                  physical PVD sample boxes.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-gutter-sm">
            <p className="font-mono text-mono-sm text-light-inverse-on-surface/80">
              DIRECT MANUFACTURER EXPORTS FROM INDIA · WHOLESALE &amp; OEM INQUIRIES WELCOME
            </p>
            <a
              href="#quote-desk"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-3 min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform text-center sm:whitespace-nowrap"
            >
              <span>Request Export Catalogue &amp; Pricing</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Project Installations & Testimonials */}
      <section className="bg-light-surface-container-low border-y border-light-outline-variant py-section">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
          <MotionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div>
              <span className="font-mono text-mono-sm text-light-secondary">PROVEN ON SITE</span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface mt-1">
                Trusted by Architects, Builders &amp; Global Partners
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              4.9 / 5.0 ACROSS 350+ PARTNERS
            </span>
          </MotionReveal>

          <MotionStagger className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <MotionItem className="h-full">
            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md h-full transition-all duration-200 hover:-translate-y-1 hover:border-light-primary">
              <p className="font-body text-body-md text-light-on-surface text-pretty">
                &ldquo;We specified 140 sets of Vanguard Mortise Locks and Apex Window Stays for our
                Worli residential tower. Every PVD Matte Black piece matched identically.&rdquo;
              </p>
              <div className="pt-gutter-sm border-t border-light-outline-variant">
                <p className="font-headline text-title-md text-light-on-surface">Rohan Kulkarni</p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">
                  Principal Architect · Studio RK, Mumbai
                </p>
              </div>
            </article>
            </MotionItem>

            <MotionItem className="h-full">
            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md h-full transition-all duration-200 hover:-translate-y-1 hover:border-light-primary">
              <p className="font-body text-body-md text-light-on-surface text-pretty">
                &ldquo;Their 304 stainless friction stays hold heavy double-glazed casement windows
                steady even during coastal gusts. Zero callbacks in three years.&rdquo;
              </p>
              <div className="pt-gutter-sm border-t border-light-outline-variant">
                <p className="font-headline text-title-md text-light-on-surface">Harpreet Gill</p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">
                  Director · Apex Facade Systems, Pune
                </p>
              </div>
            </article>
            </MotionItem>

            <MotionItem className="h-full">
            <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md h-full transition-all duration-200 hover:-translate-y-1 hover:border-light-primary">
              <p className="font-body text-body-md text-light-on-surface text-pretty">
                &ldquo;Consistent PVD finish calibration and clean showroom display boards make
                DELTAHARDWARE our fastest-moving Indian architectural hardware export line.&rdquo;
              </p>
              <div className="pt-gutter-sm border-t border-light-outline-variant">
                <p className="font-headline text-title-md text-light-on-surface">Suresh Agarwal</p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">
                  Proprietor · Agarwal Hardware Mart, Jaipur
                </p>
              </div>
            </article>
            </MotionItem>
          </MotionStagger>
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-4 flex flex-col gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-secondary">QUICK ANSWERS</span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
              Frequently Asked Questions
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Everything homeowners, contractors, and hardware dealers ask before requesting a
              quote.
            </p>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-gutter-sm">
            <details
              open
              className="group bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg"
            >
              <summary className="flex items-center justify-between gap-gutter-md cursor-pointer list-none font-headline text-title-md text-light-on-surface">
                <span>What is the minimum order quantity (MOQ) for quotes?</span>
                <ChevronDown
                  className="w-5 h-5 text-light-primary transition-transform group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                />
              </summary>
              <p className="font-body text-body-md text-light-on-surface-variant mt-3 pt-3 border-t border-light-outline-variant">
                Homeowners can request quotes starting from 1–2 sets. Contractor slab pricing starts
                at 10+ units, and wholesale dealer carton rates apply at 50+ units.
              </p>
            </details>

            <details className="group bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg">
              <summary className="flex items-center justify-between gap-gutter-md cursor-pointer list-none font-headline text-title-md text-light-on-surface">
                <span>Are DELTAHARDWARE window stays suitable for coastal cities?</span>
                <ChevronDown
                  className="w-5 h-5 text-light-primary transition-transform group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                />
              </summary>
              <p className="font-body text-body-md text-light-on-surface-variant mt-3 pt-3 border-t border-light-outline-variant">
                Yes. All Apex friction window stays use 304-grade stainless steel tracks and pass
                500-hour ASTM B117 salt-spray testing against coastal corrosion.
              </p>
            </details>

            <details className="group bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg">
              <summary className="flex items-center justify-between gap-gutter-md cursor-pointer list-none font-headline text-title-md text-light-on-surface">
                <span>Do locks, window stays, and hinges match in the same PVD finish?</span>
                <ChevronDown
                  className="w-5 h-5 text-light-primary transition-transform group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                />
              </summary>
              <p className="font-body text-body-md text-light-on-surface-variant mt-3 pt-3 border-t border-light-outline-variant">
                Yes. Matte Black (MB-01), Satin Brass (SB-02), and Brushed Nickel (BN-03) are
                calibrated across our entire catalog so every opening matches.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* Direct Quotation Desk */}
      <section
        id="quote-desk"
        className="bg-light-surface-container border-t border-light-outline-variant py-section"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <MotionReveal className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-secondary">
                DIRECT QUOTATION DESK
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                Get Itemized Pricing in 4 Hours.
              </h2>
              <p className="text-body-md text-light-on-surface-variant text-pretty">
                Whether ordering for one home or a 200-window commercial site, submit your list for
                fast retail or dealer pricing.
              </p>
              <div className="pt-gutter-sm flex flex-col gap-2 text-body-md">
                <a
                  href={buildEmailHref(contactSettings.email)}
                  className="inline-flex items-center gap-2.5 text-light-on-surface hover:text-light-primary transition-colors w-fit"
                >
                  <Mail className="w-4 h-4 shrink-0 text-light-primary" aria-hidden="true" />
                  <span>{contactSettings.email}</span>
                </a>
                <a
                  href={buildPhoneHref(contactSettings.phone)}
                  className="inline-flex items-center gap-2.5 text-light-on-surface hover:text-light-primary transition-colors w-fit"
                >
                  <Phone className="w-4 h-4 shrink-0 text-light-primary" aria-hidden="true" />
                  <span className="tabular-nums">{contactSettings.phone}</span>
                </a>
              </div>
            </div>

            <form
              id="inline-quote-form"
              onSubmit={handleDeskSubmit}
              className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
            >
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Name / Company
                </span>
                <input
                  required
                  type="text"
                  value={deskName}
                  onChange={(e) => setDeskName(e.target.value)}
                  placeholder="e.g., Arjun Mehta / Mehta Builders"
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Phone or Email
                </span>
                <input
                  required
                  type="text"
                  value={deskContact}
                  onChange={(e) => setDeskContact(e.target.value)}
                  placeholder="+91 98XXX XXXXX or email"
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                <span className="font-label text-label-lg text-light-on-surface">
                  Hardware Requirement &amp; Quantities
                </span>
                <input
                  type="text"
                  value={deskRequirement}
                  onChange={(e) => setDeskRequirement(e.target.value)}
                  placeholder="e.g., 30x Apex Window Stays, 10x Vanguard Mortise Locks (Matte Black)"
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-gutter-xs">
                {deskError ? (
                  <span className="font-label text-label-sm text-light-primary" role="alert">
                    {deskError}
                  </span>
                ) : deskSubmittedId ? (
                  <span className="font-label text-label-sm text-light-secondary" role="status">
                    Quote request #{deskSubmittedId} received! Our desk will respond within 4 hours.
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={deskSubmitting}
                  className="w-full sm:w-auto sm:ml-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform duration-150 whitespace-nowrap disabled:opacity-60"
                >
                  <span>{deskSubmitting ? 'Sending...' : 'Send Quote Request'}</span>
                  <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </form>
          </MotionReveal>
        </div>
      </section>
    </StorefrontShell>
  );
}
