/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QuickEntryForm } from './components/QuickEntryForm';
import { RecordsSection } from './components/RecordsSection';
import { SheetsModal } from './components/SheetsModal';
import { SummaryDashboard } from './components/SummaryDashboard';
import {
  DEFAULT_ACCOUNTS,
  LOAN_REPAID_CATEGORY,
  LOAN_TAKEN_CATEGORY,
  SAMPLE_ENTRIES,
  SUB_CATEGORIES,
} from './data/constants';
import { FinanceEntry, SheetSettings, UdharRepayPrefill } from './types/finance';
import {
  calculateFinancialSummary,
  calculatePartnerShares,
  calculateUdharSummary,
  isValidHttpsUrl,
  pullFromGoogleSheet,
  syncDeleteFromGoogleSheet,
  syncToGoogleSheet,
} from './utils/finance';

const STORAGE_KEYS = {
  ENTRIES: 'evs_school_finance_entries_v1',
  ACCOUNTS: 'evs_school_finance_accounts_v1',
  SUB_CATEGORIES: 'evs_school_custom_subcategories_v1',
  SETTINGS: 'evs_school_sheet_settings_v1',
  PENDING_DELETES: 'evs_school_pending_deletes_v1',
};

function loadInitialEntries(): FinanceEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to sample data if storage is malformed
  }
  return SAMPLE_ENTRIES;
}

function loadInitialAccounts(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return Array.from(new Set([...DEFAULT_ACCOUNTS, ...parsed]));
      }
    }
  } catch {
    // Ignore storage read failure
  }
  return [...DEFAULT_ACCOUNTS];
}

function loadInitialSettings(): SheetSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return {
        webhookUrl: typeof parsed.webhookUrl === 'string' ? parsed.webhookUrl : '',
        autoSync: Boolean(parsed.autoSync),
        lastSyncedAt: parsed.lastSyncedAt ?? null,
      };
    }
  } catch {
    // Ignore storage read failure
  }
  return {
    webhookUrl: '',
    autoSync: true,
    lastSyncedAt: null,
  };
}

function loadPendingDeletes(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PENDING_DELETES);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read failure
  }
  return [];
}

function loadInitialCustomSubCategories(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUB_CATEGORIES);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, string[]>;
      }
    }
  } catch {
    // Ignore storage read failure
  }
  return {};
}

export default function App() {
  const [entries, setEntries] = useState<FinanceEntry[]>(loadInitialEntries);
  const [accounts, setAccounts] = useState<string[]>(loadInitialAccounts);
  const [customSubCategories, setCustomSubCategories] = useState<
    Record<string, string[]>
  >(loadInitialCustomSubCategories);
  const [sheetSettings, setSheetSettings] = useState<SheetSettings>(
    loadInitialSettings
  );
  const [pendingDeletes, setPendingDeletes] = useState<string[]>(loadPendingDeletes);
  const [selectedAccountFilter, setSelectedAccountFilter] = useState<string>('ALL');
  const [editingEntry, setEditingEntry] = useState<FinanceEntry | null>(null);
  const [repayPrefill, setRepayPrefill] = useState<UdharRepayPrefill | null>(null);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  const pendingDeletesRef = useRef(pendingDeletes);
  pendingDeletesRef.current = pendingDeletes;

  const settingsRef = useRef(sheetSettings);
  settingsRef.current = sheetSettings;

  const syncingRef = useRef(false);
  const lastAutoSyncRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
    } catch {
      // Ignore quota errors
    }
  }, [entries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    } catch {
      // Ignore quota errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.SUB_CATEGORIES,
        JSON.stringify(customSubCategories)
      );
    } catch {
      // Ignore quota errors
    }
  }, [customSubCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(sheetSettings));
    } catch {
      // Ignore quota errors
    }
  }, [sheetSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.PENDING_DELETES,
        JSON.stringify(pendingDeletes)
      );
    } catch {
      // Ignore quota errors
    }
  }, [pendingDeletes]);

  const mergeAccountsFromEntries = useCallback((rows: FinanceEntry[]) => {
    const discovered = new Set<string>();
    const discoveredSubCats = new Map<string, Set<string>>();

    rows.forEach((r) => {
      if (r.Account?.trim()) discovered.add(r.Account.trim());
      const fromTrim = r.From_Account?.trim();
      const isFromUdharParty =
        r.Type === 'Udhar' ||
        (r.Type === 'Cash In' && r.Category === LOAN_TAKEN_CATEGORY);
      if (fromTrim && !isFromUdharParty) discovered.add(fromTrim);

      const toTrim = r.To_Account?.trim();
      const isToUdharMarker =
        r.Type === 'Udhar' ||
        toTrim === 'Credit Bill' ||
        (r.Type === 'Expense' && r.Category === LOAN_REPAID_CATEGORY);
      if (toTrim && !isToUdharMarker) discovered.add(toTrim);

      const catTrim = r.Category?.trim();
      const subTrim = r.Sub_Category?.trim();
      if (catTrim && subTrim) {
        const presets = SUB_CATEGORIES[catTrim] || [];
        const isPreset = presets.some(
          (p) =>
            p.en.toLowerCase() === subTrim.toLowerCase() ||
            p.id.toLowerCase() === subTrim.toLowerCase()
        );
        if (!isPreset) {
          if (!discoveredSubCats.has(catTrim)) {
            discoveredSubCats.set(catTrim, new Set<string>());
          }
          discoveredSubCats.get(catTrim)!.add(subTrim);
        }
      }
    });

    if (discovered.size > 0) {
      setAccounts((prev) => Array.from(new Set([...prev, ...discovered])));
    }

    if (discoveredSubCats.size > 0) {
      setCustomSubCategories((prev) => {
        const next = { ...prev };
        let changed = false;
        discoveredSubCats.forEach((subs, cat) => {
          const existing = next[cat] || [];
          const merged = Array.from(new Set([...existing, ...subs]));
          if (merged.length !== existing.length) {
            next[cat] = merged;
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }
  }, []);

  const performPullOnly = useCallback(
    async (
      overrideUrl?: string
    ): Promise<{ ok: boolean; count?: number; error?: string }> => {
      const targetUrl = (overrideUrl ?? settingsRef.current.webhookUrl).trim();
      if (!isValidHttpsUrl(targetUrl)) {
        return { ok: false, error: 'Invalid Google Apps Script URL.' };
      }
      if (syncingRef.current) {
        return { ok: false, error: 'Sync already in progress.' };
      }

      syncingRef.current = true;
      setIsSyncing(true);
      try {
        const pulled = await pullFromGoogleSheet(targetUrl);
        if (!pulled.ok || !pulled.entries) {
          return { ok: false, error: pulled.error || 'Pull failed.' };
        }

        const pulledRows = pulled.entries;
        const pulledIds = new Set(pulledRows.map((r) => r.id));

        setEntries((prev) => {
          // Keep unsynced local entries that aren't in the sheet yet
          const unsyncedLocal = prev.filter(
            (e) => e.syncStatus !== 'synced' && !pulledIds.has(e.id)
          );
          return [...unsyncedLocal, ...pulledRows];
        });

        mergeAccountsFromEntries(pulledRows);
        setSheetSettings((prev) => ({
          ...prev,
          lastSyncedAt: new Date().toISOString(),
        }));
        lastAutoSyncRef.current = Date.now();

        return { ok: true, count: pulledRows.length };
      } finally {
        syncingRef.current = false;
        setIsSyncing(false);
      }
    },
    [mergeAccountsFromEntries]
  );

  const performTwoWaySync = useCallback(
    async (
      overrideUrl?: string
    ): Promise<{ ok: boolean; count?: number; error?: string }> => {
      const targetUrl = (overrideUrl ?? settingsRef.current.webhookUrl).trim();
      if (!isValidHttpsUrl(targetUrl)) {
        return { ok: false, error: 'Invalid Google Apps Script URL.' };
      }
      if (syncingRef.current) {
        return { ok: false, error: 'Sync already in progress.' };
      }

      syncingRef.current = true;
      setIsSyncing(true);
      try {
        let pushedSomething = false;

        // 1. Push pending offline deletes to Sheet
        const deletesToPush = [...pendingDeletesRef.current];
        if (deletesToPush.length > 0) {
          for (const delId of deletesToPush) {
            await syncDeleteFromGoogleSheet(targetUrl, delId);
          }
          setPendingDeletes((prev) =>
            prev.filter((id) => !deletesToPush.includes(id))
          );
          pushedSomething = true;
        }

        // 2. Push unsynced local additions/edits to Sheet
        const unsynced = entriesRef.current.filter(
          (e) => e.syncStatus !== 'synced'
        );
        if (unsynced.length > 0) {
          const pushRes = await syncToGoogleSheet(targetUrl, unsynced);
          if (!pushRes.ok) {
            return { ok: false, error: pushRes.error };
          }
          const pushedIds = new Set(unsynced.map((u) => u.id));
          setEntries((prev) =>
            prev.map((item) =>
              pushedIds.has(item.id) ? { ...item, syncStatus: 'synced' } : item
            )
          );
          pushedSomething = true;
        }

        // Give Apps Script a brief moment to commit POST before pulling latest sheet state
        if (pushedSomething) {
          await new Promise((r) => setTimeout(r, 700));
        }

        // 3. Pull authoritative rows from Google Sheet (includes edits/adds/deletes made in Sheet)
        const pulled = await pullFromGoogleSheet(targetUrl);
        if (!pulled.ok || !pulled.entries) {
          return { ok: false, error: pulled.error || 'Pull failed.' };
        }

        const pulledRows = pulled.entries;
        const pulledIds = new Set(pulledRows.map((r) => r.id));

        setEntries((prev) => {
          // Preserve only brand-new local items created while sync was mid-flight
          const newLocalDuringSync = prev.filter(
            (e) => e.syncStatus !== 'synced' && !pulledIds.has(e.id)
          );
          return [...newLocalDuringSync, ...pulledRows];
        });

        mergeAccountsFromEntries(pulledRows);
        setSheetSettings((prev) => ({
          ...prev,
          lastSyncedAt: new Date().toISOString(),
        }));
        lastAutoSyncRef.current = Date.now();

        return { ok: true, count: pulledRows.length };
      } finally {
        syncingRef.current = false;
        setIsSyncing(false);
      }
    },
    [mergeAccountsFromEntries]
  );

  // Automatic 2-Way Sync on startup, reconnect, tab focus, and 30s background interval
  useEffect(() => {
    const maybeAutoSync = (force = false) => {
      const cfg = settingsRef.current;
      if (!cfg.autoSync || !isValidHttpsUrl(cfg.webhookUrl)) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      const elapsed = Date.now() - lastAutoSyncRef.current;
      if (!force && elapsed < 15000) return;
      void performTwoWaySync();
    };

    maybeAutoSync(true);

    const handleOnline = () => maybeAutoSync(true);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        maybeAutoSync(false);
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        maybeAutoSync(false);
      }
    }, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.clearInterval(interval);
    };
  }, [performTwoWaySync]);

  const summary = useMemo(
    () => calculateFinancialSummary(entries, accounts),
    [entries, accounts]
  );

  const partnerSummary = useMemo(
    () => calculatePartnerShares(entries, accounts),
    [entries, accounts]
  );

  const udharSummary = useMemo(
    () => calculateUdharSummary(entries),
    [entries]
  );

  const handleStartUdharRepay = useCallback((party: string, amount: number) => {
    setEditingEntry(null);
    setRepayPrefill({ party, amount, nonce: Date.now() });
    document.getElementById('quick-entry')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleAddAccount = (newName: string) => {
    const clean = newName.trim();
    if (!clean) return;
    setAccounts((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
  };

  const handleAddSubCategory = (category: string, newSub: string) => {
    const cleanCat = category.trim();
    const cleanSub = newSub.trim();
    if (!cleanCat || !cleanSub) return;
    const presets = SUB_CATEGORIES[cleanCat] || [];
    const matchesPreset = presets.some(
      (p) => p.en.toLowerCase() === cleanSub.toLowerCase()
    );
    if (matchesPreset) return;
    setCustomSubCategories((prev) => {
      const existing = prev[cleanCat] || [];
      if (existing.some((s) => s.toLowerCase() === cleanSub.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        [cleanCat]: [...existing, cleanSub],
      };
    });
  };

  const handleSaveEntry = async (
    data:
      | Omit<FinanceEntry, 'id' | 'Created_At' | 'syncStatus'>
      | Array<Omit<FinanceEntry, 'id' | 'Created_At' | 'syncStatus'>>,
    editingId?: string
  ) => {
    const cfg = settingsRef.current;
    const canSyncNow =
      cfg.autoSync &&
      isValidHttpsUrl(cfg.webhookUrl) &&
      (typeof navigator === 'undefined' || navigator.onLine);

    if (editingId && !Array.isArray(data)) {
      let updatedEntry: FinanceEntry | null = null;
      setEntries((prev) =>
        prev.map((item) => {
          if (item.id !== editingId) return item;
          updatedEntry = {
            ...item,
            ...data,
            syncStatus: 'local',
          };
          return updatedEntry;
        })
      );
      setEditingEntry(null);

      if (canSyncNow && updatedEntry) {
        const res = await syncToGoogleSheet(cfg.webhookUrl, updatedEntry);
        if (res.ok) {
          setEntries((prev) =>
            prev.map((item) =>
              item.id === editingId ? { ...item, syncStatus: 'synced' } : item
            )
          );
          setSheetSettings((prev) => ({
            ...prev,
            lastSyncedAt: new Date().toISOString(),
          }));
        }
      }
      return;
    }

    const itemsToCreate = Array.isArray(data) ? data : [data];
    const baseTime = Date.now();
    const createdEntries: FinanceEntry[] = itemsToCreate.map((item, idx) => ({
      ...item,
      id: `evs-${baseTime}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      Created_At: new Date(baseTime + idx).toISOString(),
      syncStatus: 'local',
    }));

    // Keep Expense first in recent list when paired with Partner Investment
    const displayOrder = [...createdEntries].reverse();
    setEntries((prev) => [...displayOrder, ...prev]);

    if (canSyncNow && createdEntries.length > 0) {
      const res = await syncToGoogleSheet(
        cfg.webhookUrl,
        createdEntries.length === 1 ? createdEntries[0] : createdEntries
      );
      if (res.ok) {
        const createdIds = new Set(createdEntries.map((c) => c.id));
        setEntries((prev) =>
          prev.map((item) =>
            createdIds.has(item.id) ? { ...item, syncStatus: 'synced' } : item
          )
        );
        setSheetSettings((prev) => ({
          ...prev,
          lastSyncedAt: new Date().toISOString(),
        }));
      }
    }
  };

  const handleDeleteEntry = async (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    if (editingEntry?.id === id) {
      setEditingEntry(null);
    }

    const cfg = settingsRef.current;
    if (!isValidHttpsUrl(cfg.webhookUrl)) return;

    const isOnline = typeof navigator === 'undefined' || navigator.onLine;
    if (cfg.autoSync && isOnline) {
      const res = await syncDeleteFromGoogleSheet(cfg.webhookUrl, id);
      if (!res.ok) {
        setPendingDeletes((prev) => (prev.includes(id) ? prev : [...prev, id]));
      } else {
        setSheetSettings((prev) => ({
          ...prev,
          lastSyncedAt: new Date().toISOString(),
        }));
      }
    } else {
      setPendingDeletes((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const handleLoadSampleData = () => {
    setEntries(SAMPLE_ENTRIES.map((e) => ({ ...e, syncStatus: 'local' })));
    setAccounts([...DEFAULT_ACCOUNTS]);
    setPendingDeletes([]);
    setSelectedAccountFilter('ALL');
  };

  const handleClearAllData = () => {
    setEntries([]);
    setPendingDeletes([]);
    setEditingEntry(null);
    setSelectedAccountFilter('ALL');
  };

  const hasWebhook = isValidHttpsUrl(sheetSettings.webhookUrl);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        onOpenSheetsModal={() => setIsSheetsModalOpen(true)}
        hasWebhook={hasWebhook}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6 sm:space-y-8">
        <PWAInstallButton variant="banner" />

        {/* Live Top Summary Dashboard */}
        <SummaryDashboard
          totalCashIn={summary.totalCashIn}
          totalExpense={summary.totalExpense}
          netBalance={summary.netBalance}
          schoolCombinedBal={summary.schoolCombinedBal}
          schoolCashBal={summary.schoolCashBal}
          schoolOnlineBal={summary.schoolOnlineBal}
          accounts={summary.accounts}
          partnerTotalInvested={partnerSummary.totalInvested}
          partnerShares={partnerSummary.partners}
          udharSummary={udharSummary}
          onStartUdharRepay={handleStartUdharRepay}
          selectedAccountFilter={selectedAccountFilter}
          onSelectAccountFilter={setSelectedAccountFilter}
          hasWebhook={hasWebhook}
          isSyncing={isSyncing}
          lastSyncedAt={sheetSettings.lastSyncedAt}
          onTwoWaySync={() => void performTwoWaySync()}
        />

        {/* Main 2-Column Workspace: Quick Entry + Records & Breakdowns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <QuickEntryForm
              accounts={accounts}
              customSubCategories={customSubCategories}
              udharParties={udharSummary.parties}
              repayPrefill={repayPrefill}
              onAddAccount={handleAddAccount}
              onAddSubCategory={handleAddSubCategory}
              onSaveEntry={handleSaveEntry}
              editingEntry={editingEntry}
              onCancelEdit={() => setEditingEntry(null)}
            />
          </div>

          <div className="lg:col-span-7">
            <RecordsSection
              entries={entries}
              accounts={accounts}
              customSubCategories={customSubCategories}
              accountSummaries={summary.accounts}
              udharSummary={udharSummary}
              onStartUdharRepay={handleStartUdharRepay}
              selectedAccountFilter={selectedAccountFilter}
              onSelectAccountFilter={setSelectedAccountFilter}
              onEditEntry={setEditingEntry}
              onDeleteEntry={handleDeleteEntry}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>EVS Public School · Finance & Cash Ledger</span>
          <button
            type="button"
            onClick={() => setIsSheetsModalOpen(true)}
            className="text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
          >
            Configure Google Sheets 2-Way Sync
          </button>
        </div>
      </footer>

      <SheetsModal
        isOpen={isSheetsModalOpen}
        onClose={() => setIsSheetsModalOpen(false)}
        settings={sheetSettings}
        onSaveSettings={setSheetSettings}
        entries={entries}
        isSyncing={isSyncing}
        onTwoWaySync={performTwoWaySync}
        onPullOnly={performPullOnly}
        onLoadSampleData={handleLoadSampleData}
        onClearAllData={handleClearAllData}
      />

      <OfflineIndicator />
    </div>
  );
}
