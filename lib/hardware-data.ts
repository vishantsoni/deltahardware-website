export type ProductCategory = 'locks' | 'stays' | 'hinges';

export type FinishName = 'Matte Black' | 'Satin Brass' | 'Brushed Nickel';

export type StockStatus = 'In Stock' | 'Low Stock';

export type QuoteStatus = 'Pending' | 'Quoted' | 'Dispatched';

export type DealerTier = 'Platinum' | 'Contractor';

export type DealerStatus = 'Active' | 'Pending';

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
  logoMark:
    'https://lh3.googleusercontent.com/aida/ALJJyrDRGMFbj7pTVr_IjUR9L8C4_DCDAs3j_daJWu4vIsRFjGCVF0JND9euRtMY8N4bSqZl-UKHN6ygMn5vI7HPdSWm1PpOYWvs52S6tTNoHZOb9pJyvL4PWF4UDvBxCAO_Y3MbRm8LS32ncUxZDg5fXWtHbGggcNL4oM32retmh9O86qiiZAfCNY-qNzOHZTHOhqB7lJ2y8OjkEN87dxwdVitvT3EJMYChRB26JtBdP8K3YzWy_HdSHQNb6w4f',
  logoLockup:
    'https://lh3.googleusercontent.com/aida/ALJJyrBqwHy7fQxPZdrDJFM5rLBGL2cbyHqfImDIiPCA-LmVcMj7PhexDu3lBKsi3B7MqsXkXklYEyXlsqBKEyE9xf8UNU48dnscMUeOo1RTVQA6c18OWp0Kl4uABON00DOlrdH3sv5E5NLCS0Eescad1TayRCOwuE4vBOr4XZAyOHUEeqFcCQ2_orMAP-WuVFSAvN7fcLtwmgb382BlpV8o8wk_ypKgcWkYPe8_CMWUtlD4KclyZNeA83EpvCm8',
  aboutWorkshop:
    'https://lh3.googleusercontent.com/aida/ALJJyrCBm5zAZIjsdHW_hlwS8lCfcvqjbRULIHEb-kHe-93XAycEjIUnaHeSukdET_t0YT7gK-QR7G2L-T1TFvevXI_LQoz7ekovNEOlXSZrQf1xTm2T7dUS59Dm6yzkBtH9xOpcV6e5WNF-1FumGtPCKTpbHQl_joszfP38t_bk5fCHzFPV9XYhQiDA5M8gQkS4QfqaPAhWI9CFFVwkL-KDAzqpDL8NeqxqnoaMabLaq25Fp4akV6JxMaO8yg',
  aboutFinishes:
    'https://lh3.googleusercontent.com/aida/ALJJyrDdnpiLl3y0dGCedJlhd4H3yy_wsh7JLk2fJgT2RzdHSKumZbtZfrtk_nWjEdtTAI9dfQExEkSc6tPxmRuFqQBNBRT1GBlReCzNTAbFcIcKQ0bZr2zyVa_uQBxPEKGWf1qqjUUICfx7GuLK7D5ms1L-MGLn5-M_1hqa8YNf2wQQVs6bdosmpjAME-7w1y9gjhgP5JAf5QqkuXPXJ2Tr_SQnKTDjTSEDMVA9Pjy2ohLlSlgQTgzYSd3U',
  heroMortiseLock:
    'https://lh3.googleusercontent.com/aida/ALJJyrDKtHj1hEiIen7QlKCf7iJjhMez53AUzPqR31zNmJv04JRrnS72f3A4c3gjsqvMe3ACZo491vtv6AVqQENtl4oj_-h7tBI11sHIFtzwyVq7M0v11PpiPzyk-Cn1tK3-14ySMcfDS8h6X4xvBZ9xDH5FG6D3ZgWMYfRDi9YI3UWDg6uASaqn9eqJJ79yPktDn-0rgaD3BFAE3Cg9BZWhP1aylpTL6b0StVx5upsG8vUoH8d2mhhu9jF87-Sc4Q',
  prodWindowStay:
    'https://lh3.googleusercontent.com/aida/ALJJyrBCXrWjjmIQRkvnLCVfsQF_NwqSMa7AVSO787esG0ZP8emVgGWX45IN-hP59GH6WHpXMdfVqqxe4V-WpgUfmWNXsmpte2Q4s8gzicSuM6k4P7QixZANb5hprzs9aFpBSTpGvmqvqsfLPJNSdezUWAW1raS_cZotdRafj_ztx9Tnjb1nXtEhi-KszDFqn3QzPzxxVQYUgtG7xdmhZDy9cdyJAm8qd-DFqKoGJFoSLbPaKK-DBniyIUxMZxN2',
  prodSmartDeadbolt:
    'https://lh3.googleusercontent.com/aida/ALJJyrCsDcaJf5wYf0ML1v9V1g19Vx14pUNWTYQ0xmF8wrFlIiOT4VPKbCm3_Faku13w83Z3mkaJRUDbG5uGi8jhOSPiASOPAkZ4W4I1p5sFs04bbfhpbHwOvcz7DKeenz7wkt2wimt5sUZO_yFwSMZpf1gORzg2DjXb4iLnBibReWItYNOgzB9UQxTyJjyB47w47FDmmz4nZMoCzFdW5XvFyi8y02cQ-pE2xCTcxe73QoIm8PH0acZOErZIDK9eC0Y',
  prodMortiseHandle:
    'https://lh3.googleusercontent.com/aida/ALJJyrDSDC0j-8WiN0m5_m2GZOGeSAaylmkwXk2xSoYlH6ERAlkNIBCBRxpcaCpfDq8v8OG1IlwbHbet_DjITcVpKLNgpkwi_GTj02lZWmUoCJYp1-pYCMifX89DI6zewrgiYXKCkdyNVxN9orCqvIfykg6PBABxLde7CwpFqTI4oLqcrAC45LPNhLG1ovh7w5CmBVU3mV7FgBD3vKecYFQHzn7j_D55JZ2pqbtSHyzoGDeS0-8-5CovJpfcSArdil69',
  prodCasementLock:
    'https://lh3.googleusercontent.com/aida/ALJJyrDMxoy0W6HseCA2qEv3REDrTARaxYx10G3wZYUm-5RPGw9lNbnQIPAdsZLCM-eBg2P-V5ruwFIpRVP1GMfY9e1FOb5uMs9CnYxOdiLqliUb3OaJ8CEyF3pXMz-Itr0wxuuUmHnU_Xb9I2sjj-UDPQJ80FsDJRij-JPI8sqZTBJDFcRIbZ0WgrpwYPUTqnOKKc--AADaSNLO0-O3txl24iYUcdFB0dp2NZ4NY3UivqErns-4sVdpcMxiZud5GcI',
  prodConcealedHinge:
    'https://lh3.googleusercontent.com/aida/ALJJyrBOuJFWBYrJoebOuLgTC6o5KPR78OVmxPEDOUC9XpUVt4dZZwY8a_WlBROg-wBfz5_MXmHCajP-mrY2NtMQJKvJtIrfrgZDg3jEd8EO8Y3_ThGmpRkwgQMkZT3QPkZI2mIUioQmoyP9gpWsoiT9pFo7bLftCyGFUDNzYTAup_QhIlGJGDuc7VL2AmPHp_-zJ2M1FAC7iUDc7IP_Yoa5PEHQZ_ucpJlgqbF6p-2lg7qtcB62L-wS9Cv4RQ3YoPsiyg',
  prodSlidingLatch:
    'https://lh3.googleusercontent.com/aida/ALJJyrCC-gVcMLJeMEJYoBdGuJVHr7QPZNeQQNc1QGB8oGMl5cekMr1dFDd_chMrIaRkgyniABw8KskrtY4KpVdpypxyFbfQx6sFS8RmWQGGZC9AILuInBdGNMic9rbw5TgqFx9Fo2TtsimFM59KmUmwrY8e0rZSB8jx4O4Ugijf1yvmvQHksnV0-_p7r3vAJM8YjRTYcASh-Ozukm7MSpqQ6AwMrnNZokCgXPi-cjQS_CMeApOw_9vKsM-IwQmgRA',
};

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
      { src: BRAND_IMAGES.prodMortiseHandle, alt: 'Lever handle and escutcheon profile' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
    ],
    finishes: ['Matte Black', 'Satin Brass', 'Brushed Nickel'],
    defaultFinish: 'Matte Black',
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
      { src: BRAND_IMAGES.heroMortiseLock, alt: 'Installed door lock view' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
    ],
    finishes: ['Matte Black', 'Satin Brass', 'Brushed Nickel'],
    defaultFinish: 'Matte Black',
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
      { src: BRAND_IMAGES.prodSlidingLatch, alt: 'Linear Sliding Door Lock S-115 Matte Black' },
      { src: BRAND_IMAGES.prodConcealedHinge, alt: 'Minimalist recessed hardware detail' },
      { src: BRAND_IMAGES.aboutFinishes, alt: 'PVD finish swatch comparison' },
    ],
    finishes: ['Matte Black', 'Brushed Nickel'],
    defaultFinish: 'Matte Black',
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
    deliveryTarget: 'Andheri West, Mumbai',
    deliveryEta: '48-Hour Carton Dispatch',
    summaryText: '120x Apex Window Stay W-180 (BN)',
    status: 'Pending',
    notes: 'Include 2x PVD finish sample cards and CAD cut-out templates in carton #1.',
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
    customerName: 'Verma Interiors',
    contactName: 'Rohan Verma',
    contactInfo: 'rohan@vermainteriors.in',
    tier: 'Contractor',
    tierDetail: 'Contractor Slab (10+ Units)',
    gstin: '07AAACV3312M1ZP',
    deliveryTarget: 'Gurugram, Delhi NCR',
    deliveryEta: '48-Hour Site Delivery',
    summaryText: '18x Vanguard Mortise Handle L-210 (MB)',
    status: 'Pending',
    notes: 'Label cartons by Tower B floor levels 4 through 9.',
    createdAt: '2026-12-14',
    lineItems: [
      {
        sku: 'DH-L210',
        name: 'Vanguard Mortise Handle L-210',
        specLabel: 'DH-L210 · 60mm Backset',
        finish: 'Matte Black',
        qty: 18,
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
    deliveryTarget: 'Koregaon Park, Pune',
    deliveryEta: '24-Hour Express Courier',
    summaryText: '2x Delta Pro Deadbolt D-402 (SB)',
    status: 'Quoted',
    notes: 'Include standard 60/70mm installation drilling template.',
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
