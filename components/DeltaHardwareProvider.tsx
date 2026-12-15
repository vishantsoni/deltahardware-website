'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  DealerPartner,
  DealerTier,
  HardwareProduct,
  INITIAL_PRODUCTS,
  INITIAL_TRAY_ITEMS,
  QuoteRequestRecord,
  QuoteStatus,
  QuoteTrayItem,
} from '@/lib/hardware-data';

const TRAY_STORAGE_KEY = 'deltahardware_tray_v1';

let memoryTraySnapshot: QuoteTrayItem[] | null = null;
const trayListeners = new Set<() => void>();

function loadTrayFromStorage(): QuoteTrayItem[] {
  if (memoryTraySnapshot) return memoryTraySnapshot;
  if (typeof window === 'undefined') return INITIAL_TRAY_ITEMS;
  try {
    const raw = window.localStorage.getItem(TRAY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryTraySnapshot = parsed as QuoteTrayItem[];
        return memoryTraySnapshot;
      }
    }
  } catch {
    // Fall back to default tray
  }
  memoryTraySnapshot = INITIAL_TRAY_ITEMS;
  return memoryTraySnapshot;
}

function updateTrayStore(updater: (prev: QuoteTrayItem[]) => QuoteTrayItem[]) {
  const current = loadTrayFromStorage();
  const next = updater(current);
  memoryTraySnapshot = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(TRAY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  trayListeners.forEach((listener) => listener());
}

function subscribeTray(listener: () => void) {
  trayListeners.add(listener);
  return () => {
    trayListeners.delete(listener);
  };
}

function getTraySnapshot(): QuoteTrayItem[] {
  return loadTrayFromStorage();
}

function getTrayServerSnapshot(): QuoteTrayItem[] {
  return INITIAL_TRAY_ITEMS;
}

export interface AdminUserInfo {
  email: string;
  name: string;
}

export interface AdminAuthStatus {
  checked: boolean;
  authMode: 'passcode' | 'account';
  setupRequired: boolean;
}

interface DeltaHardwareContextValue {
  products: HardwareProduct[];
  trayItems: QuoteTrayItem[];
  quotes: QuoteRequestRecord[];
  dealers: DealerPartner[];
  adminToken: string | null;
  adminUser: AdminUserInfo | null;
  adminAuthStatus: AdminAuthStatus;
  adminLoading: boolean;
  isQuoteModalOpen: boolean;
  openQuoteModal: () => void;
  closeQuoteModal: () => void;
  addToTray: (item: QuoteTrayItem) => void;
  removeFromTray: (index: number) => void;
  clearTray: () => void;
  submitTrayQuote: (nameOrFirm: string, contact: string) => Promise<string>;
  submitInlineQuote: (
    nameOrFirm: string,
    contact: string,
    requirement: string
  ) => Promise<string>;
  checkAdminAuthStatus: () => Promise<void>;
  setupFirstAdmin: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
  loginAdmin: (input: { email?: string; password: string }) => Promise<void>;
  logoutAdmin: () => void;
  refreshAdminData: (tokenOverride?: string) => Promise<void>;
  toggleProductStock: (sku: string) => Promise<void>;
  deleteProduct: (sku: string) => Promise<void>;
  addProduct: (input: {
    name: string;
    sku: string;
    categoryLabel: 'Door Locks' | 'Window Stays' | 'Hinges & Latches';
    unitRateInr?: number;
  }) => Promise<void>;
  advanceQuoteStatus: (quoteId: string) => Promise<void>;
  updateQuoteDetails: (
    quoteId: string,
    updates: Partial<Pick<QuoteRequestRecord, 'status' | 'notes' | 'lineItems'>>
  ) => Promise<void>;
  approveDealer: (dealerId: string) => Promise<void>;
  addDealer: (input: {
    name: string;
    cityAndPhone: string;
    tier: DealerTier;
  }) => Promise<void>;
}

const DeltaHardwareContext = createContext<DeltaHardwareContextValue | null>(null);

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: unknown };
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
  } catch {
    // Ignore non-JSON error responses
  }
  return fallback;
}

export function DeltaHardwareProvider({ children }: { children: React.ReactNode }) {
  const trayItems = useSyncExternalStore(
    subscribeTray,
    getTraySnapshot,
    getTrayServerSnapshot
  );

  const [products, setProducts] = useState<HardwareProduct[]>(INITIAL_PRODUCTS);
  const [quotes, setQuotes] = useState<QuoteRequestRecord[]>([]);
  const [dealers, setDealers] = useState<DealerPartner[]>([]);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);

  // Admin session token is held strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUserInfo | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminAuthStatus, setAdminAuthStatus] = useState<AdminAuthStatus>({
    checked: false,
    authMode: 'account',
    setupRequired: false,
  });

  // Load live product catalog from MySQL API on mount
  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      try {
        const res = await fetch('/api/products', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { products?: HardwareProduct[] };
        if (active && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      } catch {
        // Keep initial fallback catalog on network failure
      }
    };
    void loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  const openQuoteModal = useCallback(() => setIsQuoteModalOpen(true), []);
  const closeQuoteModal = useCallback(() => setIsQuoteModalOpen(false), []);

  const logoutAdmin = useCallback(() => {
    setAdminToken(null);
    setAdminUser(null);
    setQuotes([]);
    setDealers([]);
  }, []);

  const authFetch = useCallback(
    async (
      url: string,
      init?: RequestInit,
      tokenOverride?: string
    ): Promise<Response> => {
      const token = tokenOverride ?? adminToken;
      if (!token) {
        throw new Error('Admin session expired. Please sign in again.');
      }
      const headers = new Headers(init?.headers);
      headers.set('Authorization', `Bearer ${token}`);
      if (init?.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }

      const res = await fetch(url, {
        ...init,
        headers,
        cache: 'no-store',
      });

      if (res.status === 401) {
        logoutAdmin();
        throw new Error('Admin session expired. Please sign in again.');
      }

      return res;
    },
    [adminToken, logoutAdmin]
  );

  const checkAdminAuthStatus = useCallback(async () => {
    const headers: HeadersInit = {};
    if (adminToken) {
      headers.Authorization = `Bearer ${adminToken}`;
    }
    const res = await fetch('/api/admin/auth/status', {
      headers,
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(
        await readErrorMessage(res, 'Unable to verify administrator status.')
      );
    }
    const data = (await res.json()) as {
      authMode: 'passcode' | 'account';
      setupRequired: boolean;
      authenticated: boolean;
      admin: AdminUserInfo | null;
    };
    setAdminAuthStatus({
      checked: true,
      authMode: data.authMode,
      setupRequired: data.setupRequired,
    });
    if (!data.authenticated && adminToken) {
      logoutAdmin();
    }
  }, [adminToken, logoutAdmin]);

  const refreshAdminData = useCallback(
    async (tokenOverride?: string) => {
      setAdminLoading(true);
      try {
        const res = await authFetch('/api/admin/overview', undefined, tokenOverride);
        if (!res.ok) {
          throw new Error(
            await readErrorMessage(res, 'Unable to load admin operations data.')
          );
        }
        const data = (await res.json()) as {
          admin: AdminUserInfo;
          products: HardwareProduct[];
          quotes: QuoteRequestRecord[];
          dealers: DealerPartner[];
        };
        setAdminUser(data.admin);
        setProducts(data.products);
        setQuotes(data.quotes);
        setDealers(data.dealers);
      } finally {
        setAdminLoading(false);
      }
    },
    [authFetch]
  );

  const setupFirstAdmin = useCallback(
    async (input: { name: string; email: string; password: string }) => {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Unable to create administrator account.')
        );
      }
      const data = (await res.json()) as {
        token: string;
        admin: AdminUserInfo;
      };
      setAdminToken(data.token);
      setAdminUser(data.admin);
      setAdminAuthStatus({
        checked: true,
        authMode: 'account',
        setupRequired: false,
      });
      await refreshAdminData(data.token);
    },
    [refreshAdminData]
  );

  const loginAdmin = useCallback(
    async (input: { email?: string; password: string }) => {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Invalid administrator credentials.')
        );
      }
      const data = (await res.json()) as {
        token: string;
        admin: AdminUserInfo;
      };
      setAdminToken(data.token);
      setAdminUser(data.admin);
      await refreshAdminData(data.token);
    },
    [refreshAdminData]
  );

  const addToTray = useCallback((item: QuoteTrayItem) => {
    updateTrayStore((prev) => {
      const idx = prev.findIndex(
        (existing) => existing.sku === item.sku && existing.finish === item.finish
      );
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + item.qty };
        return updated;
      }
      return [...prev, item];
    });
  }, []);

  const removeFromTray = useCallback((index: number) => {
    updateTrayStore((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const clearTray = useCallback(() => {
    updateTrayStore(() => []);
  }, []);

  const submitTrayQuote = useCallback(
    async (nameOrFirm: string, contact: string): Promise<string> => {
      const currentTray = getTraySnapshot();
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: nameOrFirm.trim(),
          contactInfo: contact.trim(),
          items: currentTray,
        }),
      });
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Unable to submit quote request.')
        );
      }
      const data = (await res.json()) as { quote: QuoteRequestRecord };
      if (adminToken) {
        setQuotes((prev) => [data.quote, ...prev]);
      }
      return data.quote.id;
    },
    [adminToken]
  );

  const submitInlineQuote = useCallback(
    async (
      nameOrFirm: string,
      contact: string,
      requirement: string
    ): Promise<string> => {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: nameOrFirm.trim(),
          contactInfo: contact.trim(),
          requirement: requirement.trim(),
        }),
      });
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Unable to submit quote request.')
        );
      }
      const data = (await res.json()) as { quote: QuoteRequestRecord };
      if (adminToken) {
        setQuotes((prev) => [data.quote, ...prev]);
      }
      return data.quote.id;
    },
    [adminToken]
  );

  const toggleProductStock = useCallback(
    async (sku: string) => {
      const res = await authFetch(
        `/api/admin/products/${encodeURIComponent(sku)}`,
        { method: 'PATCH' }
      );
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Unable to update stock status.')
        );
      }
      const data = (await res.json()) as { product: HardwareProduct };
      setProducts((prev) =>
        prev.map((prod) => (prod.sku === data.product.sku ? data.product : prod))
      );
    },
    [authFetch]
  );

  const deleteProduct = useCallback(
    async (sku: string) => {
      const res = await authFetch(
        `/api/admin/products/${encodeURIComponent(sku)}`,
        { method: 'DELETE' }
      );
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Unable to delete hardware SKU.')
        );
      }
      setProducts((prev) => prev.filter((prod) => prod.sku !== sku));
    },
    [authFetch]
  );

  const addProduct = useCallback(
    async (input: {
      name: string;
      sku: string;
      categoryLabel: 'Door Locks' | 'Window Stays' | 'Hinges & Latches';
      unitRateInr?: number;
    }) => {
      const res = await authFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Unable to save new hardware SKU.')
        );
      }
      const data = (await res.json()) as { product: HardwareProduct };
      setProducts((prev) => [data.product, ...prev]);
    },
    [authFetch]
  );

  const updateQuoteDetails = useCallback(
    async (
      quoteId: string,
      updates: Partial<Pick<QuoteRequestRecord, 'status' | 'notes' | 'lineItems'>>
    ) => {
      const res = await authFetch(
        `/api/admin/quotes/${encodeURIComponent(quoteId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(updates),
        }
      );
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Unable to update quote record.')
        );
      }
      const data = (await res.json()) as { quote: QuoteRequestRecord };
      setQuotes((prev) =>
        prev.map((q) => (q.id === data.quote.id ? data.quote : q))
      );
    },
    [authFetch]
  );

  const advanceQuoteStatus = useCallback(
    async (quoteId: string) => {
      const current = quotes.find((q) => q.id === quoteId);
      if (!current) return;
      const nextStatus: QuoteStatus =
        current.status === 'Pending' ? 'Quoted' : 'Dispatched';
      await updateQuoteDetails(quoteId, { status: nextStatus });
    },
    [quotes, updateQuoteDetails]
  );

  const approveDealer = useCallback(
    async (dealerId: string) => {
      const res = await authFetch(
        `/api/admin/dealers/${encodeURIComponent(dealerId)}`,
        { method: 'PATCH' }
      );
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Unable to approve dealer partner.')
        );
      }
      const data = (await res.json()) as { dealer: DealerPartner };
      setDealers((prev) =>
        prev.map((d) => (d.id === data.dealer.id ? data.dealer : d))
      );
    },
    [authFetch]
  );

  const addDealer = useCallback(
    async (input: { name: string; cityAndPhone: string; tier: DealerTier }) => {
      const res = await authFetch('/api/admin/dealers', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        throw new Error(
          await readErrorMessage(res, 'Unable to register dealer partner.')
        );
      }
      const data = (await res.json()) as { dealer: DealerPartner };
      setDealers((prev) => [data.dealer, ...prev]);
    },
    [authFetch]
  );

  const value = useMemo<DeltaHardwareContextValue>(
    () => ({
      products,
      trayItems,
      quotes,
      dealers,
      adminToken,
      adminUser,
      adminAuthStatus,
      adminLoading,
      isQuoteModalOpen,
      openQuoteModal,
      closeQuoteModal,
      addToTray,
      removeFromTray,
      clearTray,
      submitTrayQuote,
      submitInlineQuote,
      checkAdminAuthStatus,
      setupFirstAdmin,
      loginAdmin,
      logoutAdmin,
      refreshAdminData,
      toggleProductStock,
      deleteProduct,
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
      adminToken,
      adminUser,
      adminAuthStatus,
      adminLoading,
      isQuoteModalOpen,
      openQuoteModal,
      closeQuoteModal,
      addToTray,
      removeFromTray,
      clearTray,
      submitTrayQuote,
      submitInlineQuote,
      checkAdminAuthStatus,
      setupFirstAdmin,
      loginAdmin,
      logoutAdmin,
      refreshAdminData,
      toggleProductStock,
      deleteProduct,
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
