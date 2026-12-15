export type ProductCategory = string;

export type FinishName = 'Matte Black' | 'Satin Brass' | 'Brushed Nickel';

export type StockStatus = 'In Stock' | 'Low Stock';

export type QuoteStatus = 'Pending' | 'Quoted' | 'Dispatched';

export type DealerTier = 'Platinum' | 'Contractor';

export type DealerStatus = 'Active' | 'Pending';

export type QuoteCurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';

export interface CurrencyConfig {
  code: QuoteCurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  defaultInrPerUnit: number;
}

export const CURRENCY_OPTIONS: Record<QuoteCurrencyCode, CurrencyConfig> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'INR (₹) — Indian Rupee',
    locale: 'en-IN',
    defaultInrPerUnit: 1,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD ($) — US Dollar',
    locale: 'en-US',
    defaultInrPerUnit: 84,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'EUR (€) — Euro',
    locale: 'en-IE',
    defaultInrPerUnit: 91,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'GBP (£) — British Pound',
    locale: 'en-GB',
    defaultInrPerUnit: 107,
  },
  AED: {
    code: 'AED',
    symbol: 'AED ',
    label: 'AED — UAE Dirham',
    locale: 'en-AE',
    defaultInrPerUnit: 23,
  },
};

export interface HardwareCategory {
  slug: string;
  label: string;
  description?: string;
}

export interface ProductAttributeVariant {
  id: string;
  attributeName: string;
  attributeValue: string;
  variantImage: string;
  skuSuffix?: string;
  priceDeltaInr?: number;
}

export interface HardwareProduct {
  sku: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  subtitleTag: string;
  badgeText?: string;
  description: string;
  image: string;
  galleryImages?: { src: string; alt: string }[];
  finishes: FinishName[];
  defaultFinish: FinishName;
  attributes: ProductAttributeVariant[];
  quickSpec: string;
  footerMeta: string;
  sizes: string[];
  unitRateInr: number;
  stockStatus: StockStatus;
  showInCatalogueGrid: boolean;
  mechanicalSpecs: { label: string; value: string }[];
  durabilitySpecs: { label: string; value: string }[];
  cutoutNotes: string;
}

export interface QuoteTrayItem {
  sku: string;
  name: string;
  finish: string;
  qty: number;
}

export interface QuoteLineItem {
  sku: string;
  name: string;
  specLabel: string;
  finish: string;
  qty: number;
  unitRate: number;
  image: string;
}

export interface QuoteRequestRecord {
  id: string;
  customerName: string;
  contactName: string;
  contactInfo: string;
  tier: 'B2B Dealer' | 'Contractor' | 'Retail';
  tierDetail: string;
  gstin?: string;
  deliveryTarget: string;
  deliveryEta: string;
  summaryText: string;
  status: QuoteStatus;
  notes: string;
  currency: QuoteCurrencyCode;
  exchangeRate: number;
  taxRate: number;
  lineItems: QuoteLineItem[];
  createdAt: string;
}

export interface DealerPartner {
  id: string;
  name: string;
  cityAndPhone: string;
  tier: DealerTier;
  monthlyCartons: string;
  status: DealerStatus;
}

export const BRAND_IMAGES = {
  logoMark: '/assets/aistudio/Screenshot_2026-12-15_135017_c738711c.png',
  logoLockup: '/assets/aistudio/Screenshot_2026-12-15_135006_47b9ba2e.png',
  aboutWorkshop: '/assets/hardware/cnc_workshop_india.jpg',
  aboutFinishes: '/assets/hardware/pvd_finishes_lab.jpg',
  heroMortiseLock: '/assets/hardware/mortise_lock_black.jpg',
  prodWindowStay: '/assets/hardware/window_stay_steel.jpg',
  prodSmartDeadbolt: '/assets/hardware/smart_deadbolt_nickel.jpg',
  prodMortiseHandle: '/assets/hardware/mortise_lock_black.jpg',
  prodCasementLock: '/assets/hardware/concealed_hinge_brass.jpg',
  prodConcealedHinge: '/assets/hardware/concealed_hinge_brass.jpg',
  prodSlidingLatch: '/assets/hardware/pvd_finishes_lab.jpg',
};

export const PRESET_HARDWARE_IMAGES: { label: string; src: string }[] = [
  { label: 'Matte Black Mortise Lock', src: '/assets/hardware/mortise_lock_black.jpg' },
  { label: '304 Stainless Window Stay', src: '/assets/hardware/window_stay_steel.jpg' },
  { label: 'Brushed Nickel Smart Deadbolt', src: '/assets/hardware/smart_deadbolt_nickel.jpg' },
  { label: 'Satin Brass Concealed Hinge & Lock', src: '/assets/hardware/concealed_hinge_brass.jpg' },
  { label: 'Matched PVD Finish Trio', src: '/assets/hardware/pvd_finishes_lab.jpg' },
  { label: 'CNC Manufacturing Workshop', src: '/assets/hardware/cnc_workshop_india.jpg' },
];

export const INITIAL_CATEGORIES: HardwareCategory[] = [
  {
    slug: 'locks',
    label: 'Door Locks',
    description: 'Solid-forged mortise locksets, lever handles, and ANSI Grade 1 deadbolts.',
  },
  {
    slug: 'stays',
    label: 'Window Stays',
    description: '304 stainless steel 4-bar friction window stays and multi-point casement locks.',
  },
  {
    slug: 'hinges',
    label: 'Hinges & Latches',
    description: '3D concealed architectural door hinges and recessed sliding door hook locks.',
  },
];

export const FINISH_COLOR_CLASS: Record<FinishName, string> = {
  'Matte Black': 'bg-finish-matte-black',
  'Satin Brass': 'bg-finish-satin-brass',
  'Brushed Nickel': 'bg-finish-brushed-nickel',
};

export const FINISH_ABBR: Record<FinishName, string> = {
  'Matte Black': 'MB',
  'Satin Brass': 'SB',
  'Brushed Nickel': 'BN',
};

export function slugifyCategory(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export const INITIAL_PRODUCTS: HardwareProduct[] = [
  {
    sku: 'DH-M90',
    name: 'Delta Sovereign Mortise Lock',
    category: 'locks',
    categoryLabel: 'Door Locks',
    subtitleTag: 'DH-M90 · SOLID FORGED BRASS',
    badgeText: 'ANSI GRADE 1',
    description:
      'Heavy-duty architectural mortise lockset with solid forged brass levers, silent nylon-cushioned latchbolt, and anti-drill Euro profile cylinder.',
    image: BRAND_IMAGES.heroMortiseLock,
    galleryImages: [
      { src: BRAND_IMAGES.heroMortiseLock, alt: 'Installed on natural oak door' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
      { src: BRAND_IMAGES.aboutWorkshop, alt: 'CNC forged solid brass bodies' },
    ],
    finishes: ['Matte Black', 'Satin Brass', 'Brushed Nickel'],
    defaultFinish: 'Matte Black',
    attributes: [
      {
        id: 'dh-m90-mb',
        attributeName: 'Finish',
        attributeValue: 'Matte Black',
        variantImage: BRAND_IMAGES.heroMortiseLock,
        skuSuffix: 'MB',
        priceDeltaInr: 0,
      },
      {
        id: 'dh-m90-sb',
        attributeName: 'Finish',
        attributeValue: 'Satin Brass',
        variantImage: BRAND_IMAGES.prodConcealedHinge,
        skuSuffix: 'SB',
        priceDeltaInr: 180,
      },
      {
        id: 'dh-m90-bn',
        attributeName: 'Finish',
        attributeValue: 'Brushed Nickel',
        variantImage: BRAND_IMAGES.aboutFinishes,
        skuSuffix: 'BN',
        priceDeltaInr: 100,
      },
    ],
    quickSpec: 'Case: 88mm · Backset: 60/70mm · Door: 35–55mm',
    footerMeta: '5-Yr Warranty',
    sizes: ['60mm Backset', '70mm Backset', '85mm Euro'],
    unitRateInr: 2450,
    stockStatus: 'In Stock',
    showInCatalogueGrid: false,
    mechanicalSpecs: [
      { label: 'Handle Material', value: 'Solid Forged Brass' },
      { label: 'Forend & Strike Plate', value: '304 Grade Stainless Steel' },
      { label: 'Security Rating', value: 'ANSI / BHMA Grade 1' },
      { label: 'Door Thickness', value: '35mm – 55mm' },
    ],
    durabilitySpecs: [
      { label: 'Coating Process', value: 'Vacuum PVD Electroplate' },
      { label: 'Salt-Spray Rating', value: '500 Hours (ASTM B117)' },
      { label: 'Cycle Endurance', value: '200,000 Latch Cycles' },
      { label: 'Box Contents', value: 'Body, Levers, Cylinder, 5 Keys' },
    ],
    cutoutNotes:
      'Mortise case depth: 88mm (for 60mm backset) · Case height: 175mm · Forend: 240 x 24 x 3mm · Spindle: 8x8mm square. Reversible latch for left- or right-hand doors.',
  },
  {
    sku: 'DH-D402',
    name: 'Delta Pro Deadbolt D-402',
    category: 'locks',
    categoryLabel: 'Door Locks',
    subtitleTag: 'DH-D402 · ANSI GRADE 1',
    badgeText: 'IN STOCK',
    description:
      'Keypad + mechanical key override deadbolt with anti-drill hardened steel cylinder.',
    image: BRAND_IMAGES.prodSmartDeadbolt,
    galleryImages: [
      { src: BRAND_IMAGES.prodSmartDeadbolt, alt: 'Delta Pro Deadbolt D-402 front keypad view' },
      { src: BRAND_IMAGES.heroMortiseLock, alt: 'Matched entry lockset installation' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
    ],
    finishes: ['Brushed Nickel', 'Matte Black', 'Satin Brass'],
    defaultFinish: 'Brushed Nickel',
    attributes: [
      {
        id: 'dh-d402-bn',
        attributeName: 'Finish',
        attributeValue: 'Brushed Nickel',
        variantImage: BRAND_IMAGES.prodSmartDeadbolt,
        skuSuffix: 'BN',
        priceDeltaInr: 0,
      },
      {
        id: 'dh-d402-mb',
        attributeName: 'Finish',
        attributeValue: 'Matte Black',
        variantImage: BRAND_IMAGES.heroMortiseLock,
        skuSuffix: 'MB',
        priceDeltaInr: 150,
      },
      {
        id: 'dh-d402-sb',
        attributeName: 'Finish',
        attributeValue: 'Satin Brass',
        variantImage: BRAND_IMAGES.prodConcealedHinge,
        skuSuffix: 'SB',
        priceDeltaInr: 250,
      },
    ],
    quickSpec: 'Backset: 60/70mm · Door: 38–55mm · MOQ: 5 pcs',
    footerMeta: '5-Yr Warranty',
    sizes: ['60mm Backset', '70mm Backset', 'Smart Keypad'],
    unitRateInr: 3200,
    stockStatus: 'In Stock',
    showInCatalogueGrid: true,
    mechanicalSpecs: [
      { label: 'Deadbolt Throw', value: '25mm Hardened Steel' },
      { label: 'Cylinder Type', value: '6-Pin Anti-Drill Brass' },
      { label: 'Security Rating', value: 'ANSI / BHMA Grade 1' },
      { label: 'Door Thickness', value: '38mm – 55mm' },
    ],
    durabilitySpecs: [
      { label: 'Coating Process', value: 'Vacuum PVD Electroplate' },
      { label: 'Weather Sealing', value: 'IP54 Exterior Gasket' },
      { label: 'Cycle Endurance', value: '150,000 Bolt Cycles' },
      { label: 'Box Contents', value: 'Deadbolt, Strike, Keypad, 3 Keys' },
    ],
    cutoutNotes:
      'Cross-bore: 54mm diameter · Edge bore: 25mm · Adjustable 60mm / 70mm latch backset · Suitable for solid core timber and steel doors.',
  },
  {
    sku: 'DH-W180',
    name: 'Apex Window Stay W-180',
    category: 'stays',
    categoryLabel: 'Window Stays',
    subtitleTag: 'DH-W180 · 304 STAINLESS',
    badgeText: 'BESTSELLER',
    description:
      'Heavy-duty 4-bar friction stay with brass slider shoe for smooth, wind-resistant opening.',
    image: BRAND_IMAGES.prodWindowStay,
    galleryImages: [
      { src: BRAND_IMAGES.prodWindowStay, alt: 'Apex Window Stay W-180 stainless track' },
      { src: BRAND_IMAGES.prodCasementLock, alt: 'Casement window hardware pairing' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
    ],
    finishes: ['Brushed Nickel', 'Matte Black'],
    defaultFinish: 'Brushed Nickel',
    attributes: [
      {
        id: 'dh-w180-bn',
        attributeName: 'Finish',
        attributeValue: 'Brushed Nickel',
        variantImage: BRAND_IMAGES.prodWindowStay,
        skuSuffix: 'BN',
        priceDeltaInr: 0,
      },
      {
        id: 'dh-w180-mb',
        attributeName: 'Finish',
        attributeValue: 'Matte Black',
        variantImage: BRAND_IMAGES.aboutFinishes,
        skuSuffix: 'MB',
        priceDeltaInr: 60,
      },
    ],
    quickSpec: 'Track: 200–450mm · Load: 28kg · MOQ: 10 pairs',
    footerMeta: '50,000 Cycles',
    sizes: ['300mm Track', '400mm Track', '450mm Heavy'],
    unitRateInr: 420,
    stockStatus: 'In Stock',
    showInCatalogueGrid: true,
    mechanicalSpecs: [
      { label: 'Track Material', value: '304 Grade Stainless Steel' },
      { label: 'Slider Shoe', value: 'Self-Lubricating Brass' },
      { label: 'Sash Weight Limit', value: '28kg per Pair' },
      { label: 'Stack Height', value: '13mm / 17mm Euro Groove' },
    ],
    durabilitySpecs: [
      { label: 'Salt-Spray Rating', value: '500 Hours (ASTM B117)' },
      { label: 'Cycle Endurance', value: '50,000 Full Cycles' },
      { label: 'Wind Resistance', value: 'Tension Screw Calibrated' },
      { label: 'Box Contents', value: '1 Pair Stays + SS304 Screws' },
    ],
    cutoutNotes:
      'Track width: 18mm · Stack height: 13.5mm · Opening angle up to 85° side-hung or 60° top-hung for uPVC, aluminium, and timber casements.',
  },
  {
    sku: 'DH-L210',
    name: 'Vanguard Mortise Handle L-210',
    category: 'locks',
    categoryLabel: 'Door Locks',
    subtitleTag: 'DH-L210 · SOLID FORGED',
    badgeText: 'IN STOCK',
    description:
      'Silent-latch mortise body with ergonomic zero-sag spring lever for main and suite doors.',
    image: BRAND_IMAGES.prodMortiseHandle,
    galleryImages: [
      { src: BRAND_IMAGES.prodMortiseHandle, alt: 'Vanguard Mortise Handle L-210 profile' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
      { src: BRAND_IMAGES.aboutWorkshop, alt: 'Precision brass machining' },
    ],
    finishes: ['Matte Black', 'Satin Brass', 'Brushed Nickel'],
    defaultFinish: 'Matte Black',
    attributes: [
      {
        id: 'dh-l210-mb',
        attributeName: 'Finish',
        attributeValue: 'Matte Black',
        variantImage: BRAND_IMAGES.prodMortiseHandle,
        skuSuffix: 'MB',
        priceDeltaInr: 0,
      },
      {
        id: 'dh-l210-sb',
        attributeName: 'Finish',
        attributeValue: 'Satin Brass',
        variantImage: BRAND_IMAGES.prodConcealedHinge,
        skuSuffix: 'SB',
        priceDeltaInr: 120,
      },
      {
        id: 'dh-l210-bn',
        attributeName: 'Finish',
        attributeValue: 'Brushed Nickel',
        variantImage: BRAND_IMAGES.aboutFinishes,
        skuSuffix: 'BN',
        priceDeltaInr: 80,
      },
    ],
    quickSpec: 'Case: 85mm · Door: 35–55mm · MOQ: 5 sets',
    footerMeta: 'Zero-Sag Spring',
    sizes: ['60mm Backset', '70mm Backset', '85mm Euro'],
    unitRateInr: 1850,
    stockStatus: 'In Stock',
    showInCatalogueGrid: true,
    mechanicalSpecs: [
      { label: 'Lever Material', value: 'Solid Forged Brass' },
      { label: 'Return Mechanism', value: 'Dual Heavy Coil Spring' },
      { label: 'Center Distance', value: '85mm Euro Profile' },
      { label: 'Door Thickness', value: '35mm – 55mm' },
    ],
    durabilitySpecs: [
      { label: 'Coating Process', value: 'Vacuum PVD Electroplate' },
      { label: 'Salt-Spray Rating', value: '500 Hours (ASTM B117)' },
      { label: 'Cycle Endurance', value: '200,000 Lever Cycles' },
      { label: 'Box Contents', value: 'Levers, Rose Plates, Mortise, 5 Keys' },
    ],
    cutoutNotes:
      'Rose diameter: 52mm · Concealed bolt-through fixings · 8x8mm precision split spindle with grub screw locking.',
  },
  {
    sku: 'DH-C320',
    name: 'Crest Casement Lock C-320',
    category: 'stays',
    categoryLabel: 'Window Stays',
    subtitleTag: 'DH-C320 · MULTI-POINT',
    description:
      'Key-locking casement handle with positive-stop cam action for timber and uPVC frames.',
    image: BRAND_IMAGES.prodCasementLock,
    galleryImages: [
      { src: BRAND_IMAGES.prodCasementLock, alt: 'Crest Casement Lock C-320 Satin Brass' },
      { src: BRAND_IMAGES.prodWindowStay, alt: 'Matched 304 stainless stay' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
    ],
    finishes: ['Satin Brass', 'Matte Black', 'Brushed Nickel'],
    defaultFinish: 'Satin Brass',
    attributes: [
      {
        id: 'dh-c320-sb',
        attributeName: 'Finish',
        attributeValue: 'Satin Brass',
        variantImage: BRAND_IMAGES.prodCasementLock,
        skuSuffix: 'SB',
        priceDeltaInr: 0,
      },
      {
        id: 'dh-c320-mb',
        attributeName: 'Finish',
        attributeValue: 'Matte Black',
        variantImage: BRAND_IMAGES.heroMortiseLock,
        skuSuffix: 'MB',
        priceDeltaInr: 40,
      },
      {
        id: 'dh-c320-bn',
        attributeName: 'Finish',
        attributeValue: 'Brushed Nickel',
        variantImage: BRAND_IMAGES.prodWindowStay,
        skuSuffix: 'BN',
        priceDeltaInr: 20,
      },
    ],
    quickSpec: 'Spindle: 7x40mm · Keyed Alike · MOQ: 10 pcs',
    footerMeta: '7mm Spindle',
    sizes: ['7x40mm Spindle', '7x30mm Spindle', 'Inline Offset'],
    unitRateInr: 540,
    stockStatus: 'In Stock',
    showInCatalogueGrid: true,
    mechanicalSpecs: [
      { label: 'Handle Body', value: 'Die-Cast Zinc Alloy' },
      { label: 'Spindle Size', value: '7x7mm Hardened Square' },
      { label: 'Fixings Center', value: '43mm Universal Pitch' },
      { label: 'Locking Action', value: '90° Positive-Stop Cam' },
    ],
    durabilitySpecs: [
      { label: 'Coating Process', value: 'Vacuum PVD Electroplate' },
      { label: 'Salt-Spray Rating', value: '480 Hours (ASTM B117)' },
      { label: 'Cycle Endurance', value: '75,000 Handle Turns' },
      { label: 'Box Contents', value: 'Handle, Key, Cover Cap, Screws' },
    ],
    cutoutNotes:
      'Standard 43mm screw centers · Supplied with key-alike cylinder option for whole-residence single-key convenience.',
  },
  {
    sku: 'DH-H80',
    name: 'Axis 3D Concealed Hinge H-80',
    category: 'hinges',
    categoryLabel: 'Hinges & Latches',
    subtitleTag: 'DH-H80 · 80KG RATED',
    description:
      'Invisible 180-degree opening door hinge with 3-axis micro-adjustment after installation.',
    image: BRAND_IMAGES.prodConcealedHinge,
    galleryImages: [
      { src: BRAND_IMAGES.prodConcealedHinge, alt: 'Axis 3D Concealed Hinge H-80 Satin Brass' },
      { src: BRAND_IMAGES.aboutWorkshop, alt: 'CNC milled stainless steel hinge bodies' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
    ],
    finishes: ['Satin Brass', 'Matte Black', 'Brushed Nickel'],
    defaultFinish: 'Satin Brass',
    attributes: [
      {
        id: 'dh-h80-sb',
        attributeName: 'Finish',
        attributeValue: 'Satin Brass',
        variantImage: BRAND_IMAGES.prodConcealedHinge,
        skuSuffix: 'SB',
        priceDeltaInr: 0,
      },
      {
        id: 'dh-h80-mb',
        attributeName: 'Finish',
        attributeValue: 'Matte Black',
        variantImage: BRAND_IMAGES.aboutFinishes,
        skuSuffix: 'MB',
        priceDeltaInr: 90,
      },
      {
        id: 'dh-h80-bn',
        attributeName: 'Finish',
        attributeValue: 'Brushed Nickel',
        variantImage: BRAND_IMAGES.prodWindowStay,
        skuSuffix: 'BN',
        priceDeltaInr: 50,
      },
    ],
    quickSpec: 'Load: 80kg/pair · 3D Adj: ±3mm · MOQ: 6 pcs',
    footerMeta: '180° Opening',
    sizes: ['80kg Pair', '120kg Pair', 'Fire-Rated 160kg'],
    unitRateInr: 1350,
    stockStatus: 'Low Stock',
    showInCatalogueGrid: true,
    mechanicalSpecs: [
      { label: 'Body Material', value: 'High-Density Zinc & 304 Links' },
      { label: '3D Adjustment', value: '±3mm H / ±2mm V / ±1.5mm Depth' },
      { label: 'Opening Angle', value: 'Full 180° Flush' },
      { label: 'Min Door Thickness', value: '38mm Flush Door' },
    ],
    durabilitySpecs: [
      { label: 'Load Rating', value: '80kg (2 Hinges) / 100kg (3 Hinges)' },
      { label: 'Bushing', value: 'Maintenance-Free PTFE' },
      { label: 'Cycle Endurance', value: '200,000 Door Swings' },
      { label: 'Box Contents', value: '1 Hinge, Cover Caps, Routing Template' },
    ],
    cutoutNotes:
      'Pocket depth: 28mm frame / 21mm leaf · Overall height: 155mm · Single 4mm hex key adjusts all three axes cleanly.',
  },
  {
    sku: 'DH-S115',
    name: 'Linear Sliding Door Lock S-115',
    category: 'hinges',
    categoryLabel: 'Hinges & Latches',
    subtitleTag: 'DH-S115 · FLUSH HOOK',
    description:
      'Recessed pocket-door hook lock with edge pull for wardrobe and patio sliding panels.',
    image: BRAND_IMAGES.prodSlidingLatch,
    galleryImages: [
      { src: BRAND_IMAGES.prodSlidingLatch, alt: 'Linear Sliding Door Lock S-115 finish trio' },
      { src: BRAND_IMAGES.prodConcealedHinge, alt: 'Minimalist recessed hardware detail' },
      { src: BRAND_IMAGES.heroMortiseLock, alt: 'Matte black door lock profile' },
    ],
    finishes: ['Matte Black', 'Brushed Nickel'],
    defaultFinish: 'Matte Black',
    attributes: [
      {
        id: 'dh-s115-mb',
        attributeName: 'Finish',
        attributeValue: 'Matte Black',
        variantImage: BRAND_IMAGES.prodSlidingLatch,
        skuSuffix: 'MB',
        priceDeltaInr: 0,
      },
      {
        id: 'dh-s115-bn',
        attributeName: 'Finish',
        attributeValue: 'Brushed Nickel',
        variantImage: BRAND_IMAGES.prodSmartDeadbolt,
        skuSuffix: 'BN',
        priceDeltaInr: 70,
      },
    ],
    quickSpec: 'Panel: 32–48mm · Flush Cut: 160x30mm · MOQ: 8 pcs',
    footerMeta: '32–48mm Panel',
    sizes: ['32–42mm Panel', '42–48mm Panel', 'Privacy Thumbturn'],
    unitRateInr: 980,
    stockStatus: 'In Stock',
    showInCatalogueGrid: true,
    mechanicalSpecs: [
      { label: 'Body Material', value: '304 Stainless Steel & Brass Hook' },
      { label: 'Panel Thickness', value: '32mm – 48mm' },
      { label: 'Hook Engagement', value: '16mm Anti-Lift Hook' },
      { label: 'Edge Pull', value: 'Integrated Spring-Loaded Ring' },
    ],
    durabilitySpecs: [
      { label: 'Coating Process', value: 'Vacuum PVD Electroplate' },
      { label: 'Salt-Spray Rating', value: '500 Hours (ASTM B117)' },
      { label: 'Cycle Endurance', value: '100,000 Hook Cycles' },
      { label: 'Box Contents', value: 'Lock Body, Flush Cups, Strike, 3 Keys' },
    ],
    cutoutNotes:
      'Flush pocket cut-out: 160 x 30mm · Backset: 50mm · Ideal for pocket doors, sliding partitions, and terrace doors.',
  },
];

export const INITIAL_TRAY_ITEMS: QuoteTrayItem[] = [
  { sku: 'DH-M90', name: 'Delta Sovereign Mortise Lock', finish: 'Matte Black', qty: 2 },
  { sku: 'DH-W180', name: 'Apex Window Stay W-180', finish: 'Brushed Nickel', qty: 8 },
];

export const INITIAL_QUOTES: QuoteRequestRecord[] = [
  {
    id: 'DH-904',
    customerName: 'Mehta Builders',
    contactName: 'Arjun Mehta',
    contactInfo: '+91 98201 44120',
    tier: 'B2B Dealer',
    tierDetail: 'B2B Dealer (50+ Units)',
    gstin: '27AABCM4829K1Z4',
    deliveryTarget: 'Mumbai, India',
    deliveryEta: 'B2B Bulk Order',
    summaryText: '120x Apex Window Stay W-180 (BN)',
    status: 'Pending',
    notes: 'Include 2x PVD finish sample cards and CAD cut-out templates.',
    currency: 'INR',
    exchangeRate: 1,
    taxRate: 18,
    createdAt: '2026-12-15',
    lineItems: [
      {
        sku: 'DH-W180',
        name: 'Apex Window Stay W-180',
        specLabel: 'DH-W180 · 300mm Track',
        finish: 'Brushed Nickel',
        qty: 120,
        unitRate: 420,
        image: BRAND_IMAGES.prodWindowStay,
      },
      {
        sku: 'DH-L210',
        name: 'Vanguard Mortise Handle L-210',
        specLabel: 'DH-L210 · 60mm Backset',
        finish: 'Matte Black',
        qty: 24,
        unitRate: 1850,
        image: BRAND_IMAGES.prodMortiseHandle,
      },
    ],
  },
  {
    id: 'DH-903',
    customerName: 'Al-Futtaim Architectural Exports',
    contactName: 'Tariq Mansoor',
    contactInfo: 'procurement@af-hardware.ae',
    tier: 'B2B Dealer',
    tierDetail: 'International Export Inquiry (50+ Units)',
    deliveryTarget: 'Dubai, UAE',
    deliveryEta: 'Export Quotation',
    summaryText: '60x Vanguard Mortise Handle L-210 (MB)',
    status: 'Pending',
    notes: 'Quote in USD for GCC export order with laser-engraved logo option.',
    currency: 'USD',
    exchangeRate: 84,
    taxRate: 0,
    createdAt: '2026-12-14',
    lineItems: [
      {
        sku: 'DH-L210',
        name: 'Vanguard Mortise Handle L-210',
        specLabel: 'DH-L210 · 60mm Backset',
        finish: 'Matte Black',
        qty: 60,
        unitRate: 1850,
        image: BRAND_IMAGES.prodMortiseHandle,
      },
    ],
  },
  {
    id: 'DH-901',
    customerName: 'Ananya Deshmukh',
    contactName: 'Ananya Deshmukh',
    contactInfo: '+91 98902 11840',
    tier: 'Retail',
    tierDetail: 'Retail Homeowner Pack (1–9 Units)',
    deliveryTarget: 'Pune, India',
    deliveryEta: 'Retail Quotation',
    summaryText: '2x Delta Pro Deadbolt D-402 (SB)',
    status: 'Quoted',
    notes: 'Include standard 60/70mm installation drilling template.',
    currency: 'INR',
    exchangeRate: 1,
    taxRate: 18,
    createdAt: '2026-12-13',
    lineItems: [
      {
        sku: 'DH-D402',
        name: 'Delta Pro Deadbolt D-402',
        specLabel: 'DH-D402 · 60/70mm Backset',
        finish: 'Satin Brass',
        qty: 2,
        unitRate: 3200,
        image: BRAND_IMAGES.prodSmartDeadbolt,
      },
    ],
  },
];

export const INITIAL_DEALERS: DealerPartner[] = [
  {
    id: 'dlr-1',
    name: 'Agarwal Hardware Mart',
    cityAndPhone: 'Jaipur · +91 98290 11204',
    tier: 'Platinum',
    monthlyCartons: '48 cartons',
    status: 'Active',
  },
  {
    id: 'dlr-2',
    name: 'Apex Facade Systems',
    cityAndPhone: 'Pune · +91 98220 77412',
    tier: 'Contractor',
    monthlyCartons: '22 cartons',
    status: 'Active',
  },
  {
    id: 'dlr-3',
    name: 'Kothari Architectural Fittings',
    cityAndPhone: 'Delhi NCR · +91 98110 65290',
    tier: 'Platinum',
    monthlyCartons: 'New Applicant',
    status: 'Pending',
  },
];

export function formatINR(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function formatCurrencyAmount(
  amountInInr: number,
  currency: QuoteCurrencyCode = 'INR',
  exchangeRate = 1
): string {
  const cfg = CURRENCY_OPTIONS[currency] ?? CURRENCY_OPTIONS.INR;
  const safeRate = exchangeRate > 0 ? exchangeRate : cfg.defaultInrPerUnit;
  const converted = currency === 'INR' ? amountInInr : amountInInr / safeRate;
  const fractionDigits = currency === 'INR' ? 0 : 2;
  const formattedNumber = converted.toLocaleString(cfg.locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return `${cfg.symbol}${formattedNumber}`;
}
