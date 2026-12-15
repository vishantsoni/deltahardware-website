'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { UserPlus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DealerTier } from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { AdminShell } from '@/components/AdminShell';

export function AdminDealersView() {
  const { dealers, adminLoading, approveDealer, addDealer } = useDeltaHardware();

  const [tierFilter, setTierFilter] = useState<'all' | DealerTier>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newDealerName, setNewDealerName] = useState('');
  const [newDealerCity, setNewDealerCity] = useState('');
  const [newDealerTier, setNewDealerTier] = useState<DealerTier>('Platinum');
  const [savingDealer, setSavingDealer] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && addModalOpen) setAddModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [addModalOpen]);

  const filteredDealers = useMemo(() => {
    return dealers.filter((d) => tierFilter === 'all' || d.tier === tierFilter);
  }, [dealers, tierFilter]);

  const activeDealersTotal = 350 + dealers.filter((d) => d.status === 'Active').length;
  const pendingApplicationsCount = 8 + dealers.filter((d) => d.status === 'Pending').length;

  const handleAddDealerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDealerName.trim() || !newDealerCity.trim()) return;
    setModalError(null);
    setSavingDealer(true);
    try {
      await addDealer({
        name: newDealerName,
        cityAndPhone: newDealerCity,
        tier: newDealerTier,
      });
      setNewDealerName('');
      setNewDealerCity('');
      setNewDealerTier('Platinum');
      setAddModalOpen(false);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Unable to register dealer partner.'
      );
    } finally {
      setSavingDealer(false);
    }
  };

  const handleApproveDealer = async (dealerId: string) => {
    setActionError(null);
    setApprovingId(dealerId);
    try {
      await approveDealer(dealerId);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to approve dealer partner.'
      );
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <AdminShell
      activeSection="dealers"
      title="Dealers & B2B Partners"
      headerRight={
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md md:px-gutter-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform whitespace-nowrap"
        >
          <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Add Dealer</span>
        </button>
      }
    >
      {actionError && (
        <div
          role="alert"
          className="rounded-lg bg-light-error-container text-light-on-error-container px-gutter-lg py-gutter-md font-body text-body-md"
        >
          {actionError}
        </div>
      )}

      {/* Regional Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            ACTIVE DEALERS
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {activeDealersTotal}
          </span>
          <span className="font-body text-body-md text-light-secondary">Across 18 cities</span>
        </div>
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            DISPLAY BOARDS ACTIVE
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            214
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant">
            PVD Finish Showrooms
          </span>
        </div>
        <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-inverse-primary">
            PENDING APPLICATIONS
          </span>
          <span className="font-headline text-headline-lg text-light-inverse-on-surface tabular-nums">
            {pendingApplicationsCount}
          </span>
          <span className="font-body text-body-md text-light-inverse-on-surface/90">
            New dealership requests
          </span>
        </div>
      </section>

      {/* Dealers Directory Table */}
      <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col">
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Authorized Showroom &amp; Contractor Accounts
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Filter by partner tier or approve pending applications.
            </p>
          </div>
          <div className="flex flex-wrap gap-gutter-xs">
            {(['all', 'Platinum', 'Contractor'] as const).map((tier) => {
              const active = tierFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`px-gutter-md py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {tier === 'all' ? 'All Tiers' : tier}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                <th className="py-3 px-gutter-lg font-medium">Partner &amp; City</th>
                <th className="py-3 px-gutter-md font-medium">Tier</th>
                <th className="py-3 px-gutter-md font-medium">Monthly Cartons</th>
                <th className="py-3 px-gutter-md font-medium">Status</th>
                <th className="py-3 px-gutter-lg font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-body-md">
              {filteredDealers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 px-gutter-lg text-center text-light-on-surface-variant"
                  >
                    {adminLoading
                      ? 'Loading B2B partners...'
                      : 'No partners match this tier filter.'}
                  </td>
                </tr>
              ) : (
                filteredDealers.map((dealer) => {
                  const isActive = dealer.status === 'Active';
                  return (
                    <tr key={dealer.id} className="hover:bg-light-surface-container-low/50">
                      <td className="py-3.5 px-gutter-lg">
                        <p className="font-label text-label-lg text-light-on-surface">
                          {dealer.name}
                        </p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant">
                          {dealer.cityAndPhone}
                        </p>
                      </td>
                      <td
                        className={`py-3.5 px-gutter-md font-mono text-mono-sm whitespace-nowrap ${
                          dealer.tier === 'Platinum'
                            ? 'text-light-secondary'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {dealer.tier}
                      </td>
                      <td className="py-3.5 px-gutter-md font-mono tabular-nums text-light-on-surface whitespace-nowrap">
                        {dealer.monthlyCartons}
                      </td>
                      <td className="py-3.5 px-gutter-md whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full font-mono text-mono-sm ${
                            isActive
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-error-container text-light-on-error-container'
                          }`}
                        >
                          {dealer.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-gutter-lg text-right whitespace-nowrap">
                        {isActive ? (
                          <Link
                            href="/admin/quotes"
                            className="px-gutter-md py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors"
                          >
                            View Quotes
                          </Link>
                        ) : (
                          <button
                            type="button"
                            disabled={approvingId === dealer.id}
                            onClick={() => void handleApproveDealer(dealer.id)}
                            className="px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors disabled:opacity-60"
                          >
                            {approvingId === dealer.id ? 'Approving...' : 'Approve'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Dealer Modal */}
      <AnimatePresence>
        {addModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-dealer-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setAddModalOpen(false)}
              className="fixed inset-0 bg-light-inverse-surface/60"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant max-w-md w-full overflow-hidden shadow-2xl"
            >
              <header className="flex items-center justify-between p-gutter-lg border-b border-light-outline-variant">
                <h2 id="add-dealer-title" className="font-headline text-title-lg text-light-on-surface">
                  Register New B2B Partner
                </h2>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  aria-label="Close dialog"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </header>
              <form
                onSubmit={handleAddDealerSubmit}
                className="p-gutter-lg flex flex-col gap-gutter-md"
              >
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Firm / Showroom Name
                  </span>
                  <input
                    required
                    type="text"
                    value={newDealerName}
                    onChange={(e) => setNewDealerName(e.target.value)}
                    placeholder="e.g., Shakti Hardware Emporium"
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    City &amp; Phone
                  </span>
                  <input
                    required
                    type="text"
                    value={newDealerCity}
                    onChange={(e) => setNewDealerCity(e.target.value)}
                    placeholder="e.g., Ahmedabad · +91 98250 12345"
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Partner Tier
                  </span>
                  <select
                    value={newDealerTier}
                    onChange={(e) => setNewDealerTier(e.target.value as DealerTier)}
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="Platinum">Platinum</option>
                    <option value="Contractor">Contractor</option>
                  </select>
                </label>
                {modalError && (
                  <p
                    role="alert"
                    className="rounded-md bg-light-error-container text-light-on-error-container px-gutter-md py-2 text-body-md"
                  >
                    {modalError}
                  </p>
                )}
                <div className="flex justify-end gap-gutter-sm pt-gutter-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError(null);
                      setAddModalOpen(false);
                    }}
                    className="px-gutter-lg py-2 rounded-full border border-light-outline-variant font-label text-label-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingDealer}
                    className="px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
                  >
                    {savingDealer ? 'Saving...' : 'Add Partner'}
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
