'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  BRAND_IMAGES,
  DealerPartner,
  DealerStatus,
  DealerTier,
  FinishName,
  HardwareProduct,
  INITIAL_DEALERS,
  INITIAL_PRODUCTS,
  INITIAL_QUOTES,
  INITIAL_TRAY_ITEMS,
  ProductCategory,
  QuoteLineItem,
  QuoteRequestRecord,
  QuoteStatus,
  QuoteTrayItem,
} from '@/lib/hardware-data';

const STORAGE_KEY = 'deltahardware_store_v1';

interface PersistedState {
  products: HardwareProduct[];
  trayItems: QuoteTrayItem[];
  quotes: QuoteRequestRecord[];
  dealers: DealerPartner[];
}

const DEFAULT_SNAPSHOT: PersistedState = {
  products: INITIAL_PRODUCTS,
  trayItems: INITIAL_TRAY_ITEMS,
  quotes: INITIAL_QUOTES,
  dealers: INITIAL_DEALERS,
};

let memorySnapshot: PersistedState | null = null;
const listeners = new Set<() => void>();

function loadSnapshotFromStorage(): PersistedState {
  if (memorySnapshot) return memorySnapshot;
  if (typeof window === 'undefined') return DEFAULT_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      memorySnapshot = {
        products:
          Array.isArray(parsed.products) && parsed.products.length > 0
            ? parsed.products
            : INITIAL_PRODUCTS,
        trayItems: Array.isArray(parsed.trayItems)
          ? parsed.trayItems
          : INITIAL_TRAY_ITEMS,
        quotes:
          Array.isArray(parsed.quotes) && parsed.quotes.length > 0
            ? parsed.quotes
            : INITIAL_QUOTES,
        dealers:
          Array.isArray(parsed.dealers) && parsed.dealers.length > 0
            ? parsed.dealers
            : INITIAL_DEALERS,
      };
      return memorySnapshot;
    }
  } catch {
    // Fall back to default seed
  }
  memorySnapshot = DEFAULT_SNAPSHOT;
  return memorySnapshot;
}

function updateStore(updater: (prev: PersistedState) => PersistedState) {
  const current = loadSnapshotFromStorage();
  const next = updater(current);
  memorySnapshot = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PersistedState {
  return loadSnapshotFromStorage();
}

function getServerSnapshot(): PersistedState {
  return DEFAULT_SNAPSHOT;
}

interface DeltaHardwareContextValue {
  products: HardwareProduct[];
  trayItems: QuoteTrayItem[];
  quotes: QuoteRequestRecord[];
  dealers: DealerPartner[];
  isQuoteModalOpen: boolean;
  openQuoteModal: () => void;
  closeQuoteModal: () => void;
  addToTray: (item: QuoteTrayItem) => void;
  removeFromTray: (index: number) => void;
  clearTray: () => void;
  submitTrayQuote: (nameOrFirm: string, contact: string) => string;
  submitInlineQuote: (nameOrFirm: string, contact: string, requirement: string) => string;
  toggleProductStock: (sku: string) => void;
  addProduct: (input: {
    name: string;
    sku: string;
    categoryLabel: 'Door Locks' | 'Window Stays' | 'Hinges & Latches';
  }) => void;
  advanceQuoteStatus: (quoteId: string) => void;
  updateQuoteDetails: (
    quoteId: string,
    updates: Partial<Pick<QuoteRequestRecord, 'status' | 'notes' | 'lineItems'>>
  ) => void;
  approveDealer: (dealerId: string) => void;
  addDealer: (input: { name: string; cityAndPhone: string; tier: DealerTier }) => void;
}

const DeltaHardwareContext = createContext<DeltaHardwareContextValue | null>(null);

export function DeltaHardwareProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const { products, trayItems, quotes, dealers } = state;
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);

  const openQuoteModal = useCallback(() => setIsQuoteModalOpen(true), []);
  const closeQuoteModal = useCallback(() => setIsQuoteModalOpen(false), []);

  const addToTray = useCallback((item: QuoteTrayItem) => {
    updateStore((prev) => {
      const idx = prev.trayItems.findIndex(
        (existing) => existing.sku === item.sku && existing.finish === item.finish
      );
      if (idx !== -1) {
        const updated = [...prev.trayItems];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + item.qty };
        return { ...prev, trayItems: updated };
      }
      return { ...prev, trayItems: [...prev.trayItems, item] };
    });
  }, []);

  const removeFromTray = useCallback((index: number) => {
    updateStore((prev) => ({
      ...prev,
      trayItems: prev.trayItems.filter((_, idx) => idx !== index),
    }));
  }, []);

  const clearTray = useCallback(() => {
    updateStore((prev) => ({ ...prev, trayItems: [] }));
  }, []);

  const submitTrayQuote = useCallback((nameOrFirm: string, contact: string): string => {
    const snap = getSnapshot();
    const newId = `DH-${905 + snap.quotes.length}`;
    const totalUnits = snap.trayItems.reduce((acc, item) => acc + item.qty, 0);
    const tier: QuoteRequestRecord['tier'] =
      totalUnits >= 50 ? 'B2B Dealer' : totalUnits >= 10 ? 'Contractor' : 'Retail';
    const tierDetail =
      tier === 'B2B Dealer'
        ? 'B2B Dealer (50+ Units)'
        : tier === 'Contractor'
        ? 'Contractor Slab (10+ Units)'
        : 'Retail Homeowner Pack (1–9 Units)';

    const lineItems: QuoteLineItem[] =
      snap.trayItems.length > 0
        ? snap.trayItems.map((tray) => {
            const matched = snap.products.find((p) => p.sku === tray.sku);
            return {
              sku: tray.sku,
              name: tray.name,
              specLabel: `${tray.sku} · ${matched?.sizes[0] ?? 'Standard Spec'}`,
              finish: tray.finish,
              qty: tray.qty,
              unitRate: matched?.unitRateInr ?? 1450,
              image: matched?.image ?? BRAND_IMAGES.heroMortiseLock,
            };
          })
        : [
            {
              sku: 'DH-M90',
              name: 'Delta Sovereign Mortise Lock',
              specLabel: 'DH-M90 · 60mm Backset',
              finish: 'Matte Black',
              qty: 1,
              unitRate: 2450,
              image: BRAND_IMAGES.heroMortiseLock,
            },
          ];

    const summaryText =
      snap.trayItems.length > 0
        ? snap.trayItems
            .map((i) => `${i.qty}x ${i.name} (${i.finish.split(' ').map((w) => w[0]).join('')})`)
            .join(', ')
        : 'General Hardware Quotation Request';

    const newQuote: QuoteRequestRecord = {
      id: newId,
      customerName: nameOrFirm.trim(),
      contactName: nameOrFirm.trim(),
      contactInfo: contact.trim(),
      tier,
      tierDetail,
      deliveryTarget: 'India Pan-Region Dispatch',
      deliveryEta: '48-Hour Carton Dispatch',
      summaryText,
      status: 'Pending',
      notes: 'Submitted via Storefront Quote Tray.',
      lineItems,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    updateStore((prev) => ({ ...prev, quotes: [newQuote, ...prev.quotes] }));
    return newId;
  }, []);

  const submitInlineQuote = useCallback(
    (nameOrFirm: string, contact: string, requirement: string): string => {
      const snap = getSnapshot();
      const newId = `DH-${905 + snap.quotes.length}`;
      const newQuote: QuoteRequestRecord = {
        id: newId,
        customerName: nameOrFirm.trim(),
        contactName: nameOrFirm.trim(),
        contactInfo: contact.trim(),
        tier: 'Contractor',
        tierDetail: 'Direct Quotation Desk Inquiry',
        deliveryTarget: 'Client Site Address Pending',
        deliveryEta: '4-Hour Quotation Turnaround',
        summaryText: requirement.trim() || 'Custom Architectural Hardware Schedule',
        status: 'Pending',
        notes: requirement.trim() || 'Requested itemized pricing from Direct Quotation Desk.',
        lineItems: [
          {
            sku: 'DH-W180',
            name: 'Apex Window Stay W-180',
            specLabel: 'DH-W180 · 300mm Track',
            finish: 'Brushed Nickel',
            qty: 20,
            unitRate: 420,
            image: BRAND_IMAGES.prodWindowStay,
          },
        ],
        createdAt: new Date().toISOString().slice(0, 10),
      };

      updateStore((prev) => ({ ...prev, quotes: [newQuote, ...prev.quotes] }));
      return newId;
    },
    []
  );

  const toggleProductStock = useCallback((sku: string) => {
    updateStore((prev) => ({
      ...prev,
      products: prev.products.map((prod) =>
        prod.sku === sku
          ? {
              ...prod,
              stockStatus: prod.stockStatus === 'In Stock' ? 'Low Stock' : 'In Stock',
            }
          : prod
      ),
    }));
  }, []);

  const addProduct = useCallback(
    (input: {
      name: string;
      sku: string;
      categoryLabel: 'Door Locks' | 'Window Stays' | 'Hinges & Latches';
    }) => {
      const categoryMap: Record<
        'Door Locks' | 'Window Stays' | 'Hinges & Latches',
        { category: ProductCategory; image: string; quickSpec: string; rate: number }
      > = {
        'Door Locks': {
          category: 'locks',
          image: BRAND_IMAGES.prodMortiseHandle,
          quickSpec: 'Case: 85mm · Door: 35–55mm · MOQ: 5 sets',
          rate: 1950,
        },
        'Window Stays': {
          category: 'stays',
          image: BRAND_IMAGES.prodWindowStay,
          quickSpec: 'Track: 300mm · Load: 28kg · MOQ: 10 pairs',
          rate: 480,
        },
        'Hinges & Latches': {
          category: 'hinges',
          image: BRAND_IMAGES.prodConcealedHinge,
          quickSpec: 'Load: 80kg/pair · 304 Stainless · MOQ: 6 pcs',
          rate: 1200,
        },
      };

      const meta = categoryMap[input.categoryLabel];
      const cleanSku = input.sku.trim().toUpperCase();
      const finishes: FinishName[] = ['Matte Black', 'Satin Brass', 'Brushed Nickel'];

      const newProduct: HardwareProduct = {
        sku: cleanSku,
        name: input.name.trim(),
        category: meta.category,
        categoryLabel: input.categoryLabel,
        subtitleTag: `${cleanSku} · ARCHITECTURAL GRADE`,
        badgeText: 'NEW SKU',
        description: `Precision-engineered ${input.categoryLabel.toLowerCase()} unit calibrated in matched PVD finishes for residential and commercial openings.`,
        image: meta.image,
        galleryImages: [
          { src: meta.image, alt: input.name.trim() },
          { src: BRAND_IMAGES.aboutFinishes, alt: 'Matched PVD finishes' },
        ],
        finishes,
        defaultFinish: 'Matte Black',
        quickSpec: meta.quickSpec,
        footerMeta: '5-Yr Warranty',
        sizes: ['Standard Spec', 'Heavy Duty'],
        unitRateInr: meta.rate,
        stockStatus: 'In Stock',
        showInCatalogueGrid: true,
        mechanicalSpecs: [
          { label: 'Base Material', value: '304 Stainless / Forged Brass' },
          { label: 'SKU Reference', value: cleanSku },
          { label: 'Category', value: input.categoryLabel },
          { label: 'Quality Standard', value: 'ANSI / ASTM B117 Tested' },
        ],
        durabilitySpecs: [
          { label: 'Coating Process', value: 'Vacuum PVD Electroplate' },
          { label: 'Salt-Spray Rating', value: '500 Hours (ASTM B117)' },
          { label: 'Warranty', value: '5-Year Mechanical Replacement' },
          { label: 'Dispatch Lead', value: '48 Hours Ready Stock' },
        ],
        cutoutNotes:
          'Standard architectural mounting template and stainless fasteners supplied inside each box.',
      };

      updateStore((prev) => ({ ...prev, products: [newProduct, ...prev.products] }));
    },
    []
  );

  const advanceQuoteStatus = useCallback((quoteId: string) => {
    updateStore((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) => {
        if (q.id !== quoteId) return q;
        const nextStatus: QuoteStatus = q.status === 'Pending' ? 'Quoted' : 'Dispatched';
        return { ...q, status: nextStatus };
      }),
    }));
  }, []);

  const updateQuoteDetails = useCallback(
    (
      quoteId: string,
      updates: Partial<Pick<QuoteRequestRecord, 'status' | 'notes' | 'lineItems'>>
    ) => {
      updateStore((prev) => ({
        ...prev,
        quotes: prev.quotes.map((q) => (q.id === quoteId ? { ...q, ...updates } : q)),
      }));
    },
    []
  );

  const approveDealer = useCallback((dealerId: string) => {
    updateStore((prev) => ({
      ...prev,
      dealers: prev.dealers.map((d) =>
        d.id === dealerId
          ? {
              ...d,
              status: 'Active' as DealerStatus,
              monthlyCartons:
                d.monthlyCartons === 'New Applicant' ? '12 cartons' : d.monthlyCartons,
            }
          : d
      ),
    }));
  }, []);

  const addDealer = useCallback(
    (input: { name: string; cityAndPhone: string; tier: DealerTier }) => {
      const newDealer: DealerPartner = {
        id: `dlr-${Date.now()}`,
        name: input.name.trim(),
        cityAndPhone: input.cityAndPhone.trim(),
        tier: input.tier,
        monthlyCartons: '0 cartons',
        status: 'Active',
      };
      updateStore((prev) => ({ ...prev, dealers: [newDealer, ...prev.dealers] }));
    },
    []
  );

  const value = useMemo<DeltaHardwareContextValue>(
    () => ({
      products,
      trayItems,
      quotes,
      dealers,
      isQuoteModalOpen,
      openQuoteModal,
      closeQuoteModal,
      addToTray,
      removeFromTray,
      clearTray,
      submitTrayQuote,
      submitInlineQuote,
      toggleProductStock,
      addProduct,
      advanceQuoteStatus,
      updateQuoteDetails,
      approveDealer,
      addDealer,
    }),
    [
      products,
      trayItems,
      quotes,
      dealers,
      isQuoteModalOpen,
      openQuoteModal,
      closeQuoteModal,
      addToTray,
      removeFromTray,
      clearTray,
      submitTrayQuote,
      submitInlineQuote,
      toggleProductStock,
      addProduct,
      advanceQuoteStatus,
      updateQuoteDetails,
      approveDealer,
      addDealer,
    ]
  );

  return (
    <DeltaHardwareContext.Provider value={value}>
      {children}
    </DeltaHardwareContext.Provider>
  );
}

export function useDeltaHardware(): DeltaHardwareContextValue {
  const ctx = useContext(DeltaHardwareContext);
  if (!ctx) {
    throw new Error('useDeltaHardware must be used within DeltaHardwareProvider');
  }
  return ctx;
}
