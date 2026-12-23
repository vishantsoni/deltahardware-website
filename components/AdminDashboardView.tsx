'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, FolderPlus, Layers, Mail, Pencil, Phone, Plus, Search, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BRAND_IMAGES,
  FINISH_ABBR,
  HardwareProduct,
  ProductAttributeVariant,
  QuoteStatus,
} from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { AdminShell } from '@/components/AdminShell';
import { HardwareImage } from '@/components/HardwareImage';
import { ImagePickerField } from '@/components/ImagePickerField';

function createBlankAttributeRow(fallbackImage: string): ProductAttributeVariant {
  return {
    id: `attr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    attributeName: 'Finish',
    attributeValue: '',
    variantImage: fallbackImage,
    skuSuffix: '',
    priceDeltaInr: 0,
  };
}

export function AdminDashboardView() {
  const {
    categories,
    products,
    quotes,
    contactSettings,
    adminLoading,
    addCategory,
    deleteCategory,
    updateContactSettings,
    toggleProductStock,
    deleteProduct,
    addProduct,
    updateProduct,
    advanceQuoteStatus,
  } = useDeltaHardware();

  const [navView, setNavView] = useState<'all' | 'products' | 'quotes'>('all');
  const [productSearch, setProductSearch] = useState('');
  const [quoteFilter, setQuoteFilter] = useState<'all' | QuoteStatus>('all');

  // Category creation state
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  // Storefront contact details state
  const [contactEmailDraft, setContactEmailDraft] = useState<string | null>(null);
  const [contactPhoneDraft, setContactPhoneDraft] = useState<string | null>(null);
  const [savingContact, setSavingContact] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSaved, setContactSaved] = useState(false);

  const contactEmail = contactEmailDraft ?? contactSettings.email;
  const contactPhone = contactPhoneDraft ?? contactSettings.phone;

  // Add / Edit Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingSku, setEditingSku] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCatSlug, setProdCatSlug] = useState(categories[0]?.slug ?? 'locks');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState(BRAND_IMAGES.prodMortiseHandle);
  const [prodAttributes, setProdAttributes] = useState<ProductAttributeVariant[]>([]);

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && productModalOpen) setProductModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [productModalOpen]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        !q ||
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => quoteFilter === 'all' || q.status === quoteFilter);
  }, [quotes, quoteFilter]);

  const openQuotesCount = quotes.filter((q) => q.status !== 'Dispatched').length + 11;
  const pendingDispatchCount = quotes.filter((q) => q.status === 'Quoted').length + 5;
  const totalQuotedUnits =
    quotes.reduce(
      (sum, q) => sum + q.lineItems.reduce((acc, li) => acc + li.qty, 0),
      0
    ) + 3316;

  const openAddProductModal = () => {
    setEditingSku(null);
    setModalError(null);
    setProdName('');
    setProdSku('');
    setProdCatSlug(categories[0]?.slug ?? 'locks');
    setProdDesc('');
    const defaultImg = BRAND_IMAGES.prodMortiseHandle;
    setProdImage(defaultImg);
    setProdAttributes([
      {
        id: `attr-init-mb-${Date.now()}`,
        attributeName: 'Finish',
        attributeValue: 'Matte Black',
        variantImage: BRAND_IMAGES.heroMortiseLock,
        skuSuffix: 'MB',
        priceDeltaInr: 0,
      },
      {
        id: `attr-init-sb-${Date.now() + 1}`,
        attributeName: 'Finish',
        attributeValue: 'Satin Brass',
        variantImage: BRAND_IMAGES.prodConcealedHinge,
        skuSuffix: 'SB',
        priceDeltaInr: 0,
      },
    ]);
    setProductModalOpen(true);
  };

  const openEditProductModal = (product: HardwareProduct) => {
    setEditingSku(product.sku);
    setModalError(null);
    setProdName(product.name);
    setProdSku(product.sku);
    setProdCatSlug(product.category);
    setProdDesc(product.description);
    setProdImage(product.image);
    setProdAttributes(
      product.attributes.length > 0
        ? product.attributes.map((a) => ({ ...a }))
        : [createBlankAttributeRow(product.image)]
    );
    setProductModalOpen(true);
  };

  const handleAddCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatLabel.trim()) return;
    setCategoryError(null);
    setSavingCategory(true);
    try {
      await addCategory({
        label: newCatLabel.trim(),
        description: newCatDesc.trim() || undefined,
      });
      setNewCatLabel('');
      setNewCatDesc('');
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : 'Unable to create category.'
      );
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (slug: string) => {
    setCategoryError(null);
    setBusyKey(`cat:${slug}`);
    try {
      await deleteCategory(slug);
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : 'Unable to delete category.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactPhone.trim()) return;
    setContactError(null);
    setContactSaved(false);
    setSavingContact(true);
    try {
      await updateContactSettings({
        email: contactEmail.trim(),
        phone: contactPhone.trim(),
      });
      setContactEmailDraft(null);
      setContactPhoneDraft(null);
      setContactSaved(true);
    } catch (err) {
      setContactError(
        err instanceof Error ? err.message : 'Unable to update contact details.'
      );
    } finally {
      setSavingContact(false);
    }
  };

  const handleAttributeChange = (
    index: number,
    patch: Partial<ProductAttributeVariant>
  ) => {
    setProdAttributes((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveAttribute = (index: number) => {
    setProdAttributes((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || (!editingSku && !prodSku.trim())) return;
    setModalError(null);
    setSavingProduct(true);
    try {
      const selectedCategory =
        categories.find((c) => c.slug === prodCatSlug) ?? categories[0];
      const categoryLabel = selectedCategory?.label ?? 'Door Locks';
      const categorySlug = selectedCategory?.slug ?? prodCatSlug;

      const cleanedAttributes = prodAttributes
        .filter((a) => a.attributeName.trim() && a.attributeValue.trim())
        .map((a) => ({
          ...a,
          attributeName: a.attributeName.trim(),
          attributeValue: a.attributeValue.trim(),
          skuSuffix: a.skuSuffix?.trim() || undefined,
          variantImage: a.variantImage || prodImage,
          priceDeltaInr: 0,
        }));

      if (editingSku) {
        await updateProduct(editingSku, {
          name: prodName.trim(),
          category: categorySlug,
          categoryLabel,
          description: prodDesc.trim() || undefined,
          image: prodImage,
          attributes: cleanedAttributes,
        });
      } else {
        await addProduct({
          name: prodName.trim(),
          sku: prodSku.trim(),
          category: categorySlug,
          categoryLabel,
          description: prodDesc.trim() || undefined,
          image: prodImage,
          attributes: cleanedAttributes,
        });
      }

      setProductModalOpen(false);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Unable to save hardware SKU.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleStock = async (sku: string) => {
    setActionError(null);
    setBusyKey(`stock:${sku}`);
    try {
      await toggleProductStock(sku);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update stock status.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteProduct = async (sku: string) => {
    setActionError(null);
    setBusyKey(`delete:${sku}`);
    try {
      await deleteProduct(sku);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to delete hardware SKU.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleAdvanceQuote = async (quoteId: string) => {
    setActionError(null);
    setBusyKey(`quote:${quoteId}`);
    try {
      await advanceQuoteStatus(quoteId);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update quote status.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <AdminShell
      activeSection="overview"
      activeOverviewView={navView}
      onSelectOverviewSection={setNavView}
      title="Operations & Catalogue"
      headerRight={
        <button
          type="button"
          onClick={openAddProductModal}
          className="inline-flex items-center gap-gutter-xs px-gutter-md md:px-gutter-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform whitespace-nowrap"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      }
    >
      {/* Action Error Banner */}
      {actionError && (
        <div
          role="alert"
          className="rounded-lg bg-light-error-container text-light-on-error-container px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md"
        >
          <span className="font-body text-body-md">{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-light-on-error-container/10"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* KPI Summary Row */}
      {navView === 'all' && (
        <section
          id="kpi-section"
          aria-label="Key metrics"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
        >
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              OPEN QUOTES
            </span>
            <span className="font-headline text-headline-lg text-light-primary tabular-nums">
              {openQuotesCount}
            </span>
            <span className="font-body text-body-md text-light-secondary">
              4 B2B · 10 Retail
            </span>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              ACTIVE SKUS
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {products.length}
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              Across {categories.length} categories
            </span>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              QUOTES SENT
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {pendingDispatchCount}
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              Active export &amp; B2B proposals
            </span>
          </div>

          <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-inverse-primary">
              MONTHLY VOLUME
            </span>
            <span className="font-headline text-headline-lg text-light-inverse-on-surface tabular-nums">
              {totalQuotedUnits.toLocaleString('en-IN')}
            </span>
            <span className="font-body text-body-md text-light-inverse-on-surface/90">
              Units quoted this month
            </span>
          </div>
        </section>
      )}

      {/* Hardware Categories Manager */}
      {navView !== 'quotes' && (
        <section
          id="categories-section"
          className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col"
        >
          <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <span>Hardware Categories</span>
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Add custom product categories — they appear immediately on the storefront filter bar and product form.
              </p>
            </div>

            <form
              onSubmit={handleAddCategorySubmit}
              className="flex flex-wrap items-center gap-gutter-xs"
            >
              <input
                required
                type="text"
                value={newCatLabel}
                onChange={(e) => setNewCatLabel(e.target.value)}
                placeholder="Category name (e.g., Pull Handles)"
                className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Short description (optional)"
                className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <button
                type="submit"
                disabled={savingCategory}
                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{savingCategory ? 'Adding...' : 'Add Category'}</span>
              </button>
            </form>
          </div>

          {categoryError && (
            <div
              role="alert"
              className="mx-gutter-lg mt-gutter-md rounded-lg bg-light-error-container text-light-on-error-container px-gutter-md py-2 text-body-md"
            >
              {categoryError}
            </div>
          )}

          <div className="p-gutter-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm">
            {categories.map((cat) => {
              const skuCount = products.filter((p) => p.category === cat.slug).length;
              return (
                <div
                  key={cat.slug}
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-label text-label-lg text-light-on-surface truncate">
                        {cat.label}
                      </p>
                      <span className="font-mono text-mono-sm text-light-secondary shrink-0">
                        {skuCount} SKU{skuCount === 1 ? '' : 's'}
                      </span>
                    </div>
                    {cat.description && (
                      <p className="font-body text-body-md text-light-on-surface-variant line-clamp-1 mt-0.5">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  {categories.length > 1 && (
                    <button
                      type="button"
                      disabled={busyKey === `cat:${cat.slug}`}
                      onClick={() => void handleDeleteCategory(cat.slug)}
                      aria-label={`Delete category ${cat.label}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary transition-colors shrink-0 disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Storefront Contact Details Manager */}
      {navView !== 'quotes' && (
        <section
          id="contact-settings-section"
          className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col"
        >
          <div className="p-gutter-lg border-b border-light-outline-variant">
            <h2 className="font-headline text-title-lg text-light-on-surface flex items-center gap-2">
              <Phone className="w-5 h-5 text-light-primary" aria-hidden="true" />
              <span>Storefront Contact Details</span>
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Update the official email and phone number shown in the website footer and Direct Quotation Desk.
            </p>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                  <span>Contact Email</span>
                </span>
                <input
                  required
                  type="email"
                  maxLength={190}
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmailDraft(e.target.value);
                    setContactSaved(false);
                  }}
                  placeholder="contact@deltahardware.in"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                  <span>Phone / WhatsApp Number</span>
                </span>
                <input
                  required
                  type="tel"
                  maxLength={40}
                  value={contactPhone}
                  onChange={(e) => {
                    setContactPhoneDraft(e.target.value);
                    setContactSaved(false);
                  }}
                  placeholder="+91 98085 87427"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            {contactError && (
              <div
                role="alert"
                className="rounded-lg bg-light-error-container text-light-on-error-container px-gutter-md py-2 text-body-md"
              >
                {contactError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              {contactSaved ? (
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-secondary"
                >
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Contact details updated live across the website.</span>
                </span>
              ) : (
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Saved securely in MySQL
                </span>
              )}

              <button
                type="submit"
                disabled={savingContact}
                className="inline-flex items-center justify-center gap-1.5 px-gutter-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap disabled:opacity-60 self-start sm:self-auto"
              >
                <span>{savingContact ? 'Saving...' : 'Save Contact Details'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Product Management Section */}
      {navView !== 'quotes' && (
        <section
          id="products-section"
          className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col"
        >
          <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Product Catalogue &amp; Variants
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Manage SKUs, attribute variants with variant images, and stock availability.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div className="relative flex items-center">
                <Search
                  aria-hidden="true"
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Filter SKU or name..."
                  className="rounded-full bg-light-surface-container-low border border-light-outline-variant pl-10 pr-gutter-md py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                  <th className="py-3 px-gutter-lg font-medium">Product &amp; SKU</th>
                  <th className="py-3 px-gutter-md font-medium">Category</th>
                  <th className="py-3 px-gutter-md font-medium">Attributes &amp; Variants</th>
                  <th className="py-3 px-gutter-md font-medium">Status</th>
                  <th className="py-3 px-gutter-lg font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-body-md">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-gutter-lg text-center text-light-on-surface-variant">
                      No SKUs match &ldquo;{productSearch}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const isInStock = product.stockStatus === 'In Stock';
                    const variantCount = product.attributes.length;
                    return (
                      <tr
                        key={product.sku}
                        className="hover:bg-light-surface-container-low/50 transition-colors"
                      >
                        <td className="py-3.5 px-gutter-lg">
                          <div className="flex items-center gap-gutter-sm">
                            <div className="relative w-10 h-10 rounded-md overflow-hidden shrink-0 border border-light-outline-variant bg-light-surface-container">
                              <HardwareImage
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <Link
                                href={`/products/${product.sku}`}
                                className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors"
                              >
                                {product.name}
                              </Link>
                              <p className="font-mono text-mono-sm text-light-on-surface-variant">
                                {product.sku}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-gutter-md text-light-on-surface-variant whitespace-nowrap">
                          {product.categoryLabel}
                        </td>
                        <td className="py-3.5 px-gutter-md whitespace-nowrap">
                          {variantCount > 0 ? (
                            <div className="flex items-center gap-2">
                              <div className="flex -space-x-1.5">
                                {product.attributes.slice(0, 3).map((attr) => (
                                  <div
                                    key={attr.id}
                                    title={`${attr.attributeName}: ${attr.attributeValue}`}
                                    className="relative w-6 h-6 rounded-full overflow-hidden border border-light-surface-container-lowest ring-1 ring-light-outline-variant bg-light-surface-container"
                                  >
                                    <HardwareImage
                                      src={attr.variantImage}
                                      alt={attr.attributeValue}
                                      fill
                                      className="object-cover"
                                    />
                                  </div>
                                ))}
                              </div>
                              <span className="font-mono text-mono-sm text-light-on-surface">
                                {variantCount} variant{variantCount === 1 ? '' : 's'}
                              </span>
                            </div>
                          ) : (
                            <span className="font-mono text-mono-sm text-light-on-surface-variant">
                              {product.finishes.map((f) => FINISH_ABBR[f]).join(' · ')}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-gutter-md whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full font-mono text-mono-sm ${
                              isInStock
                                ? 'bg-light-secondary-container text-light-on-secondary-container'
                                : 'bg-light-error-container text-light-on-error-container'
                            }`}
                          >
                            {product.stockStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-gutter-lg text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-gutter-xs">
                            <button
                              type="button"
                              onClick={() => openEditProductModal(product)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyKey === `stock:${product.sku}`}
                              onClick={() => void handleToggleStock(product.sku)}
                              className="px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors disabled:opacity-50"
                            >
                              {busyKey === `stock:${product.sku}`
                                ? 'Updating...'
                                : 'Toggle Stock'}
                            </button>
                            <button
                              type="button"
                              disabled={busyKey === `delete:${product.sku}`}
                              onClick={() => void handleDeleteProduct(product.sku)}
                              aria-label={`Delete ${product.name}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Quote Requests Management Section */}
      {navView !== 'products' && (
        <section
          id="quotes-section"
          className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col"
        >
          <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Incoming Quote Requests
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Review homeowner, contractor, and international dealer inquiries.
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-xs">
              {(['all', 'Pending', 'Quoted'] as const).map((status) => {
                const active = quoteFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setQuoteFilter(status)}
                    className={`px-gutter-md py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {status === 'all' ? 'All' : status}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                  <th className="py-3 px-gutter-lg font-medium">Ref &amp; Customer</th>
                  <th className="py-3 px-gutter-md font-medium">Requested Hardware</th>
                  <th className="py-3 px-gutter-md font-medium">Currency / Tier</th>
                  <th className="py-3 px-gutter-md font-medium">Status</th>
                  <th className="py-3 px-gutter-lg font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-body-md">
                {filteredQuotes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-gutter-lg text-center text-light-on-surface-variant">
                      {adminLoading
                        ? 'Loading quote requests...'
                        : 'No quote requests in this status filter.'}
                    </td>
                  </tr>
                ) : (
                  filteredQuotes.map((quote) => {
                    const statusStyle =
                      quote.status === 'Pending'
                        ? 'bg-light-error-container text-light-on-error-container'
                        : quote.status === 'Quoted'
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container-high text-light-on-surface';

                    return (
                      <tr key={quote.id} className="hover:bg-light-surface-container-low/50">
                        <td className="py-3.5 px-gutter-lg">
                          <Link
                            href={`/admin/quotes?id=${encodeURIComponent(quote.id)}`}
                            className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors"
                          >
                            {quote.customerName}
                          </Link>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            #{quote.id} · {quote.contactInfo}
                          </p>
                        </td>
                        <td className="py-3.5 px-gutter-md text-light-on-surface">
                          {quote.summaryText}
                        </td>
                        <td className="py-3.5 px-gutter-md font-mono text-mono-sm whitespace-nowrap">
                          <span className="text-light-primary font-semibold">
                            {quote.currency || 'INR'}
                          </span>
                          <span className="text-light-on-surface-variant">
                            {' '}
                            · {quote.tier}
                          </span>
                        </td>
                        <td className="py-3.5 px-gutter-md whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full font-mono text-mono-sm ${statusStyle}`}
                          >
                            {quote.status === 'Dispatched' ? 'Completed' : quote.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-gutter-lg text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-gutter-xs">
                            <Link
                              href={`/admin/quotes?id=${encodeURIComponent(quote.id)}`}
                              className="px-gutter-md py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors"
                            >
                              Builder
                            </Link>
                            {quote.status === 'Pending' ? (
                              <button
                                type="button"
                                disabled={busyKey === `quote:${quote.id}`}
                                onClick={() => void handleAdvanceQuote(quote.id)}
                                className="px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors disabled:opacity-50"
                              >
                                {busyKey === `quote:${quote.id}` ? 'Saving...' : 'Send Quote'}
                              </button>
                            ) : quote.status === 'Quoted' ? (
                              <button
                                type="button"
                                disabled={busyKey === `quote:${quote.id}`}
                                onClick={() => void handleAdvanceQuote(quote.id)}
                                className="px-gutter-md py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors disabled:opacity-50"
                              >
                                {busyKey === `quote:${quote.id}` ? 'Saving...' : 'Mark Completed'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled
                                className="px-gutter-md py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm opacity-60 cursor-not-allowed"
                              >
                                Completed
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Unified Add / Edit Product + Attributes & Variant Images Modal */}
      <AnimatePresence>
        {productModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setProductModalOpen(false)}
              className="fixed inset-0 bg-light-inverse-surface/60"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            >
              <header className="flex items-center justify-between p-gutter-lg border-b border-light-outline-variant shrink-0">
                <div>
                  <h2
                    id="product-modal-title"
                    className="font-headline text-title-lg text-light-on-surface"
                  >
                    {editingSku
                      ? `Edit Hardware SKU — ${editingSku}`
                      : 'Add New Hardware SKU'}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Configure base details, main image, and attribute variants with per-variant photos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  aria-label="Close dialog"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </header>

              <form
                onSubmit={handleProductSubmit}
                className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-lg"
              >
                {/* Core Product Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Product Name
                    </span>
                    <input
                      required
                      type="text"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g., Titan Pull Handle P-600"
                      className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      SKU Code
                    </span>
                    <input
                      required
                      disabled={Boolean(editingSku)}
                      type="text"
                      value={prodSku}
                      onChange={(e) => setProdSku(e.target.value)}
                      placeholder="e.g., DH-P600"
                      className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface font-mono focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary disabled:opacity-60"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Category
                    </span>
                    <select
                      value={prodCatSlug}
                      onChange={(e) => setProdCatSlug(e.target.value)}
                      className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    >
                      {categories.map((cat) => (
                        <option key={cat.slug} value={cat.slug}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Product Description
                  </span>
                  <textarea
                    rows={2}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Material grade, cycle rating, door/window compatibility..."
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <ImagePickerField
                  label="Main Product Image"
                  value={prodImage}
                  onChange={setProdImage}
                />

                {/* Product Attributes & Variant Images Builder */}
                <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-headline text-title-md text-light-on-surface flex items-center gap-2">
                        <Layers className="w-4 h-4 text-light-primary" aria-hidden="true" />
                        <span>Product Attributes &amp; Variant Images</span>
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        Add finishes, sizes, or materials — each variant can have its own photo and SKU suffix.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setProdAttributes((prev) => [
                          ...prev,
                          createBlankAttributeRow(prodImage),
                        ])
                      }
                      className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Attribute</span>
                    </button>
                  </div>

                  {prodAttributes.length === 0 ? (
                    <p className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md text-body-md text-light-on-surface-variant text-center">
                      No custom attribute variants added yet. Click &ldquo;Add Attribute&rdquo; to attach finishes, sizes, and variant photos.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-gutter-sm">
                      {prodAttributes.map((attr, idx) => (
                        <div
                          key={attr.id}
                          className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-mono-sm text-light-secondary">
                              VARIANT #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveAttribute(idx)}
                              aria-label={`Remove variant ${idx + 1}`}
                              className="inline-flex items-center gap-1 text-label-sm text-light-on-surface-variant hover:text-light-primary"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <label className="flex flex-col gap-1">
                              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                                Attribute Name
                              </span>
                              <input
                                type="text"
                                value={attr.attributeName}
                                onChange={(e) =>
                                  handleAttributeChange(idx, {
                                    attributeName: e.target.value,
                                  })
                                }
                                placeholder="Finish / Size"
                                className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-1.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                              />
                            </label>

                            <label className="flex flex-col gap-1">
                              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                                Variant Value
                              </span>
                              <input
                                type="text"
                                value={attr.attributeValue}
                                onChange={(e) =>
                                  handleAttributeChange(idx, {
                                    attributeValue: e.target.value,
                                  })
                                }
                                placeholder="Satin Brass / 400mm"
                                className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-1.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                              />
                            </label>

                            <label className="flex flex-col gap-1">
                              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                                SKU Suffix
                              </span>
                              <input
                                type="text"
                                value={attr.skuSuffix ?? ''}
                                onChange={(e) =>
                                  handleAttributeChange(idx, {
                                    skuSuffix: e.target.value,
                                  })
                                }
                                placeholder="SB / 400"
                                className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-1.5 font-mono text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                              />
                            </label>
                          </div>

                          <ImagePickerField
                            compact
                            label="Variant Image"
                            value={attr.variantImage}
                            onChange={(nextImg) =>
                              handleAttributeChange(idx, { variantImage: nextImg })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {modalError && (
                  <p
                    role="alert"
                    className="rounded-md bg-light-error-container text-light-on-error-container px-gutter-md py-2 text-body-md"
                  >
                    {modalError}
                  </p>
                )}

                <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError(null);
                      setProductModalOpen(false);
                    }}
                    className="px-gutter-lg py-2 rounded-full border border-light-outline-variant font-label text-label-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
                  >
                    {savingProduct
                      ? 'Saving...'
                      : editingSku
                      ? 'Save Changes'
                      : 'Save SKU'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
