/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { Header } from './components/Header';
import { ManageListsModal } from './components/ManageListsModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PartyStatementModal } from './components/PartyStatementModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QuickEntryForm } from './components/QuickEntryForm';
import { RecordsSection } from './components/RecordsSection';
import { SheetsModal } from './components/SheetsModal';
import { SummaryDashboard } from './components/SummaryDashboard';
import {
  CATEGORIES,
  DEFAULT_ACCOUNTS,
  DIRECT_SETTLEMENT_ACCOUNT,
  LOAN_REPAID_CATEGORY,
  LOAN_TAKEN_CATEGORY,
  PARTNER_INVESTMENT_CATEGORY,
  PARTNER_WITHDRAWAL_CATEGORY,
  SAMPLE_ENTRIES,
  SUB_CATEGORIES,
  TRANSFER_CATEGORY,
} from './data/constants';
import {
  CategoryOption,
  FinanceEntry,
  FullAppBackup,
  PartnerActionPrefill,
  SheetSettings,
  UdharRepayPrefill,
} from './types/finance';
import {
  calculateFinancialSummary,
  calculatePartnerShares,
  calculateUdharSummary,
  getTodayISO,
  isValidHttpsUrl,
  pullFromGoogleSheet,
  syncDeleteFromGoogleSheet,
  syncToGoogleSheet,
} from './utils/finance';

const STORAGE_KEYS = {
  ENTRIES: 'evs_school_finance_entries_v1',
  ACCOUNTS: 'evs_school_finance_accounts_v1',
  CUSTOM_CATEGORIES: 'evs_school_custom_categories_v1',
  HIDDEN_CATEGORIES: 'evs_school_hidden_categories_v1',
  SUB_CATEGORIES: 'evs_school_custom_subcategories_v1',
  HIDDEN_SUB_CATEGORIES: 'evs_school_hidden_subcategories_v1',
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
        return Array.from(
          new Set(
            [...DEFAULT_ACCOUNTS, ...parsed].filter(
              (a) => typeof a === 'string' && a.trim() !== '' && a !== DIRECT_SETTLEMENT_ACCOUNT
            )
          )
        );
      }
    }
  } catch {
    // Ignore storage read failure
  }
  return [...DEFAULT_ACCOUNTS];
}

function loadInitialCustomCategories(): CategoryOption[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_CATEGORIES);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as CategoryOption[];
    }
  } catch {
    // Ignore storage read failure
  }
  return [];
}

function loadInitialHiddenCategories(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HIDDEN_CATEGORIES);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((v) => typeof v === 'string');
    }
  } catch {
    // Ignore storage read failure
  }
  return [];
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

function loadInitialSubCatMap(storageKey: string): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(storageKey);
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
  const [customCategories, setCustomCategories] = useState<CategoryOption[]>(
    loadInitialCustomCategories
  );
  const [hiddenCategories, setHiddenCategories] = useState<string[]>(
    loadInitialHiddenCategories
  );
  const [customSubCategories, setCustomSubCategories] = useState<
    Record<string, string[]>
  >(() => loadInitialSubCatMap(STORAGE_KEYS.SUB_CATEGORIES));
  const [hiddenSubCategories, setHiddenSubCategories] = useState<
    Record<string, string[]>
  >(() => loadInitialSubCatMap(STORAGE_KEYS.HIDDEN_SUB_CATEGORIES));
  const [sheetSettings, setSheetSettings] = useState<SheetSettings>(
    loadInitialSettings
  );
  const [pendingDeletes, setPendingDeletes] = useState<string[]>(loadPendingDeletes);
  const [selectedAccountFilter, setSelectedAccountFilter] = useState<string>('ALL');
  const [editingEntry, setEditingEntry] = useState<FinanceEntry | null>(null);
  const [repayPrefill, setRepayPrefill] = useState<UdharRepayPrefill | null>(null);
  const [partnerPrefill, setPartnerPrefill] = useState<PartnerActionPrefill | null>(
    null
  );
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);
  const [isManageListsOpen, setIsManageListsOpen] = useState(false);
  const [statementParty, setStatementParty] = useState<string | null>(null);
  const [deletedUndo, setDeletedUndo] = useState<{
    entry: FinanceEntry;
    expiresAt: number;
  } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  const customCategoriesRef = useRef(customCategories);
  customCategoriesRef.current = customCategories;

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
        STORAGE_KEYS.CUSTOM_CATEGORIES,
        JSON.stringify(customCategories)
      );
    } catch {
      // Ignore quota errors
    }
  }, [customCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.HIDDEN_CATEGORIES,
        JSON.stringify(hiddenCategories)
      );
    } catch {
      // Ignore quota errors
    }
  }, [hiddenCategories]);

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
      localStorage.setItem(
        STORAGE_KEYS.HIDDEN_SUB_CATEGORIES,
        JSON.stringify(hiddenSubCategories)
      );
    } catch {
      // Ignore quota errors
    }
  }, [hiddenSubCategories]);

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

  useEffect(() => {
    if (!deletedUndo) return;
    const msLeft = Math.max(deletedUndo.expiresAt - Date.now(), 0);
    const timer = window.setTimeout(() => setDeletedUndo(null), msLeft);
    return () => window.clearTimeout(timer);
  }, [deletedUndo]);

  const pushUpdatedEntriesToSheet = useCallback(async (rows: FinanceEntry[]) => {
    if (rows.length === 0) return;
    const cfg = settingsRef.current;
    const canSyncNow =
      cfg.autoSync &&
      isValidHttpsUrl(cfg.webhookUrl) &&
      (typeof navigator === 'undefined' || navigator.onLine);
    if (!canSyncNow) return;

    const res = await syncToGoogleSheet(
      cfg.webhookUrl,
      rows.length === 1 ? rows[0] : rows
    );
    if (res.ok) {
      const updatedIds = new Set(rows.map((r) => r.id));
      setEntries((prev) =>
        prev.map((item) =>
          updatedIds.has(item.id) ? { ...item, syncStatus: 'synced' } : item
        )
      );
      setSheetSettings((prev) => ({
        ...prev,
        lastSyncedAt: new Date().toISOString(),
      }));
    }
  }, []);

  const mergeAccountsFromEntries = useCallback((rows: FinanceEntry[]) => {
    const discoveredAccounts = new Set<string>();
    const discoveredSubCats = new Map<string, Set<string>>();
    const discoveredCats = new Map<string, CategoryOption>();

    const knownBuiltInCats = new Set(CATEGORIES.map((c) => c.en.toLowerCase()));
    const knownCustomCats = new Set(
      customCategoriesRef.current.map((c) => c.en.toLowerCase())
    );

    rows.forEach((r) => {
      const accTrim = r.Account?.trim();
      if (accTrim && accTrim !== DIRECT_SETTLEMENT_ACCOUNT) {
        discoveredAccounts.add(accTrim);
      }

      const fromTrim = r.From_Account?.trim();
      const isFromUdharParty =
        r.Type === 'Udhar' ||
        (r.Type === 'Cash In' && r.Category === LOAN_TAKEN_CATEGORY);
      if (
        fromTrim &&
        !isFromUdharParty &&
        fromTrim !== DIRECT_SETTLEMENT_ACCOUNT
      ) {
        discoveredAccounts.add(fromTrim);
      }

      const toTrim = r.To_Account?.trim();
      const isToUdharMarker =
        r.Type === 'Udhar' ||
        toTrim === 'Credit Bill' ||
        (r.Type === 'Expense' && r.Category === LOAN_REPAID_CATEGORY);
      if (toTrim && !isToUdharMarker && toTrim !== DIRECT_SETTLEMENT_ACCOUNT) {
        discoveredAccounts.add(toTrim);
      }

      const catTrim = r.Category?.trim();
      if (
        catTrim &&
        catTrim !== TRANSFER_CATEGORY &&
        !knownBuiltInCats.has(catTrim.toLowerCase()) &&
        !knownCustomCats.has(catTrim.toLowerCase()) &&
        !discoveredCats.has(catTrim.toLowerCase())
      ) {
        const entryType = r.Type === 'Cash In' ? 'Cash In' : 'Expense';
        discoveredCats.set(catTrim.toLowerCase(), {
          id: catTrim,
          en: catTrim,
          hi: catTrim,
          shortEn: catTrim,
          shortHi: catTrim,
          forTypes: [entryType],
          isCustom: true,
        });
      }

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

    if (discoveredAccounts.size > 0) {
      setAccounts((prev) => Array.from(new Set([...prev, ...discoveredAccounts])));
    }

    if (discoveredCats.size > 0) {
      setCustomCategories((prev) => {
        const existingLower = new Set(prev.map((c) => c.en.toLowerCase()));
        const additions = Array.from(discoveredCats.values()).filter(
          (c) => !existingLower.has(c.en.toLowerCase())
        );
        return additions.length > 0 ? [...prev, ...additions] : prev;
      });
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

        if (pushedSomething) {
          await new Promise((r) => setTimeout(r, 700));
        }

        const pulled = await pullFromGoogleSheet(targetUrl);
        if (!pulled.ok || !pulled.entries) {
          return { ok: false, error: pulled.error || 'Pull failed.' };
        }

        const pulledRows = pulled.entries;
        const pulledIds = new Set(pulledRows.map((r) => r.id));

        setEntries((prev) => {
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

  const statementPartySummary = useMemo(() => {
    if (!statementParty) return null;
    return udharSummary.parties.find((p) => p.party === statementParty) || null;
  }, [statementParty, udharSummary.parties]);

  const handleStartUdharRepay = useCallback((party: string, amount: number) => {
    setEditingEntry(null);
    setPartnerPrefill(null);
    setRepayPrefill({ party, amount, nonce: Date.now() });
    document.getElementById('quick-entry')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleStartPartnerAction = useCallback(
    (prefill: Omit<PartnerActionPrefill, 'nonce'>) => {
      setEditingEntry(null);
      setRepayPrefill(null);
      setPartnerPrefill({ ...prefill, nonce: Date.now() });
      document.getElementById('quick-entry')?.scrollIntoView({ behavior: 'smooth' });
    },
    []
  );

  const handleAddAccount = (newName: string) => {
    const clean = newName.trim();
    if (!clean || clean === DIRECT_SETTLEMENT_ACCOUNT) return;
    setAccounts((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
  };

  const handleAddSubCategory = (category: string, newSub: string) => {
    const cleanCat = category.trim();
    const cleanSub = newSub.trim();
    if (!cleanCat || !cleanSub) return;

    // Unhide if previously hidden
    setHiddenSubCategories((prev) => {
      const list = prev[cleanCat] || [];
      if (!list.includes(cleanSub)) return prev;
      return {
        ...prev,
        [cleanCat]: list.filter((s) => s !== cleanSub),
      };
    });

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

  const handleAddCategory = (
    nameEn: string,
    nameHi: string,
    forType: 'Expense' | 'Cash In'
  ) => {
    const cleanEn = nameEn.trim();
    const cleanHi = nameHi.trim() || cleanEn;
    if (!cleanEn) return;

    setHiddenCategories((prev) => prev.filter((c) => c !== cleanEn));

    const existsBuiltIn = CATEGORIES.some(
      (c) => c.en.toLowerCase() === cleanEn.toLowerCase()
    );
    if (existsBuiltIn) return;

    setCustomCategories((prev) => {
      if (prev.some((c) => c.en.toLowerCase() === cleanEn.toLowerCase())) {
        return prev;
      }
      return [
        ...prev,
        {
          id: cleanEn,
          en: cleanEn,
          hi: cleanHi,
          shortEn: cleanEn,
          shortHi: cleanHi,
          forTypes: [forType],
          isCustom: true,
        },
      ];
    });
  };

  const handleRenameCategory = (oldName: string, newName: string, newHi?: string) => {
    const cleanOld = oldName.trim();
    const cleanNew = newName.trim();
    if (!cleanOld || !cleanNew) return;
    const cleanHi = newHi?.trim() || cleanNew;

    const isCustom = customCategories.some((c) => c.en === cleanOld);
    const builtInMatch = CATEGORIES.find((c) => c.en === cleanOld);

    if (isCustom) {
      setCustomCategories((prev) =>
        prev.map((c) =>
          c.en === cleanOld
            ? {
                ...c,
                id: cleanNew,
                en: cleanNew,
                shortEn: cleanNew,
                hi: cleanHi,
                shortHi: cleanHi,
              }
            : c
        )
      );
    } else if (builtInMatch && cleanNew !== cleanOld) {
      setHiddenCategories((prev) =>
        prev.includes(cleanOld) ? prev : [...prev, cleanOld]
      );
      setCustomCategories((prev) => {
        if (prev.some((c) => c.en.toLowerCase() === cleanNew.toLowerCase())) {
          return prev;
        }
        return [
          ...prev,
          {
            id: cleanNew,
            en: cleanNew,
            hi: cleanHi,
            shortEn: cleanNew,
            shortHi: cleanHi,
            forTypes: [...builtInMatch.forTypes],
            isCustom: true,
          },
        ];
      });
    }

    if (cleanNew !== cleanOld) {
      setHiddenCategories((prev) =>
        prev.includes(cleanNew) ? prev.filter((c) => c !== cleanNew) : prev
      );

      setHiddenSubCategories((prev) => {
        if (!prev[cleanOld]) return prev;
        const next = { ...prev };
        const movedHidden = next[cleanOld];
        delete next[cleanOld];
        next[cleanNew] = Array.from(
          new Set([...(next[cleanNew] || []), ...movedHidden])
        );
        return next;
      });

      setCustomSubCategories((prev) => {
        if (!prev[cleanOld] && !(SUB_CATEGORIES[cleanOld]?.length > 0)) return prev;
        const moved = [
          ...(SUB_CATEGORIES[cleanOld] || []).map((s) => s.en),
          ...(prev[cleanOld] || []),
          ...(prev[cleanNew] || []),
        ];
        const next = { ...prev };
        delete next[cleanOld];
        next[cleanNew] = Array.from(new Set(moved));
        return next;
      });

      const changedRows: FinanceEntry[] = [];
      setEntries((prev) =>
        prev.map((e) => {
          if (e.Category !== cleanOld) return e;
          const updated: FinanceEntry = {
            ...e,
            Category: cleanNew,
            syncStatus: 'local',
          };
          changedRows.push(updated);
          return updated;
        })
      );
      if (changedRows.length > 0) {
        void pushUpdatedEntriesToSheet(changedRows);
      }
    }
  };

  const handleToggleHideCategory = (catName: string) => {
    setHiddenCategories((prev) =>
      prev.includes(catName)
        ? prev.filter((c) => c !== catName)
        : [...prev, catName]
    );
  };

  const handleDeleteOrMergeCategory = (catName: string, moveToCategory?: string) => {
    if (moveToCategory && moveToCategory !== catName) {
      const changedRows: FinanceEntry[] = [];
      setEntries((prev) =>
        prev.map((e) => {
          if (e.Category !== catName) return e;
          const updated: FinanceEntry = {
            ...e,
            Category: moveToCategory,
            syncStatus: 'local',
          };
          changedRows.push(updated);
          return updated;
        })
      );
      if (changedRows.length > 0) {
        void pushUpdatedEntriesToSheet(changedRows);
      }
    }

    const isBuiltIn = CATEGORIES.some((c) => c.en === catName);
    if (isBuiltIn) {
      setHiddenCategories((prev) =>
        prev.includes(catName) ? prev : [...prev, catName]
      );
    }
    setCustomCategories((prev) => prev.filter((c) => c.en !== catName));
    setCustomSubCategories((prev) => {
      if (!(catName in prev)) return prev;
      const next = { ...prev };
      delete next[catName];
      return next;
    });
  };

  const handleRenameSubCategory = (
    parentCat: string,
    oldSub: string,
    newSub: string
  ) => {
    const cleanNew = newSub.trim();
    if (!cleanNew || cleanNew === oldSub) return;

    const isPreset = (SUB_CATEGORIES[parentCat] || []).some((s) => s.en === oldSub);
    if (isPreset) {
      setHiddenSubCategories((prev) => {
        const list = prev[parentCat] || [];
        return list.includes(oldSub)
          ? prev
          : { ...prev, [parentCat]: [...list, oldSub] };
      });
    }

    setCustomSubCategories((prev) => {
      const existing = prev[parentCat] || [];
      const filtered = existing.filter((s) => s !== oldSub);
      const isNewPreset = (SUB_CATEGORIES[parentCat] || []).some(
        (s) => s.en.toLowerCase() === cleanNew.toLowerCase()
      );
      const nextList = isNewPreset
        ? filtered
        : Array.from(new Set([...filtered, cleanNew]));
      return { ...prev, [parentCat]: nextList };
    });

    const changedRows: FinanceEntry[] = [];
    setEntries((prev) =>
      prev.map((e) => {
        if (e.Category !== parentCat || (e.Sub_Category || '').trim() !== oldSub) {
          return e;
        }
        const updated: FinanceEntry = {
          ...e,
          Sub_Category: cleanNew,
          syncStatus: 'local',
        };
        changedRows.push(updated);
        return updated;
      })
    );
    if (changedRows.length > 0) {
      void pushUpdatedEntriesToSheet(changedRows);
    }
  };

  const handleToggleHideSubCategory = (parentCat: string, subName: string) => {
    setHiddenSubCategories((prev) => {
      const list = prev[parentCat] || [];
      const nextList = list.includes(subName)
        ? list.filter((s) => s !== subName)
        : [...list, subName];
      return { ...prev, [parentCat]: nextList };
    });
  };

  const handleDeleteSubCategory = (
    parentCat: string,
    subName: string,
    moveToSub?: string
  ) => {
    const changedRows: FinanceEntry[] = [];
    setEntries((prev) =>
      prev.map((e) => {
        if (
          e.Category !== parentCat ||
          (e.Sub_Category || '').trim() !== subName
        ) {
          return e;
        }
        const updated: FinanceEntry = {
          ...e,
          Sub_Category: moveToSub || '',
          syncStatus: 'local',
        };
        changedRows.push(updated);
        return updated;
      })
    );
    if (changedRows.length > 0) {
      void pushUpdatedEntriesToSheet(changedRows);
    }

    const isPreset = (SUB_CATEGORIES[parentCat] || []).some(
      (s) => s.en === subName
    );
    if (isPreset) {
      setHiddenSubCategories((prev) => {
        const list = prev[parentCat] || [];
        return list.includes(subName)
          ? prev
          : { ...prev, [parentCat]: [...list, subName] };
      });
    }
    setCustomSubCategories((prev) => {
      const list = prev[parentCat] || [];
      if (!list.includes(subName)) return prev;
      return { ...prev, [parentCat]: list.filter((s) => s !== subName) };
    });
  };

  const handleRenameAccount = (oldName: string, newName: string) => {
    const cleanNew = newName.trim();
    if (!cleanNew || cleanNew === oldName || cleanNew === DIRECT_SETTLEMENT_ACCOUNT) {
      return;
    }

    setAccounts((prev) =>
      Array.from(new Set(prev.map((a) => (a === oldName ? cleanNew : a))))
    );
    if (selectedAccountFilter === oldName) {
      setSelectedAccountFilter(cleanNew);
    }

    const changedRows: FinanceEntry[] = [];
    setEntries((prev) =>
      prev.map((e) => {
        const hitAcc = e.Account === oldName;
        const hitFrom = e.From_Account === oldName;
        const hitTo = e.To_Account === oldName;
        if (!hitAcc && !hitFrom && !hitTo) return e;
        const updated: FinanceEntry = {
          ...e,
          Account: hitAcc ? cleanNew : e.Account,
          From_Account: hitFrom ? cleanNew : e.From_Account,
          To_Account: hitTo ? cleanNew : e.To_Account,
          syncStatus: 'local',
        };
        changedRows.push(updated);
        return updated;
      })
    );
    if (changedRows.length > 0) {
      void pushUpdatedEntriesToSheet(changedRows);
    }
  };

  const handleDeleteAccount = (name: string, reassignTo?: string) => {
    const target = reassignTo || 'School Cash';
    const changedRows: FinanceEntry[] = [];
    setEntries((prev) =>
      prev.map((e) => {
        const hitAcc = e.Account === name;
        const hitFrom = e.From_Account === name;
        const hitTo = e.To_Account === name;
        if (!hitAcc && !hitFrom && !hitTo) return e;
        const updated: FinanceEntry = {
          ...e,
          Account: hitAcc ? target : e.Account,
          From_Account: hitFrom ? target : e.From_Account,
          To_Account: hitTo ? target : e.To_Account,
          syncStatus: 'local',
        };
        changedRows.push(updated);
        return updated;
      })
    );
    if (changedRows.length > 0) {
      void pushUpdatedEntriesToSheet(changedRows);
    }

    setAccounts((prev) => prev.filter((a) => a !== name));
    if (selectedAccountFilter === name) {
      setSelectedAccountFilter('ALL');
    }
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

  const handleDirectEqualizePartners = (
    topPartner: string,
    trailingPartner: string,
    halfAmount: number
  ) => {
    if (halfAmount <= 0 || !topPartner || !trailingPartner) return;
    const today = getTodayISO();

    const investEntry: Omit<FinanceEntry, 'id' | 'Created_At' | 'syncStatus'> = {
      Date: today,
      Type: 'Cash In',
      Category: PARTNER_INVESTMENT_CATEGORY,
      Sub_Category: '',
      Description: `50-50 Hisab Barabar — ${trailingPartner} paid ${topPartner} directly`,
      Amount: halfAmount,
      Account: DIRECT_SETTLEMENT_ACCOUNT,
      From_Account: trailingPartner,
      To_Account: '',
      Payment_Mode: 'Cash',
      Bill_No: '',
    };

    const withdrawEntry: Omit<FinanceEntry, 'id' | 'Created_At' | 'syncStatus'> = {
      Date: today,
      Type: 'Expense',
      Category: PARTNER_WITHDRAWAL_CATEGORY,
      Sub_Category: '',
      Description: `50-50 Hisab Barabar — ${topPartner} received from ${trailingPartner}`,
      Amount: halfAmount,
      Account: DIRECT_SETTLEMENT_ACCOUNT,
      From_Account: topPartner,
      To_Account: '',
      Payment_Mode: 'Cash',
      Bill_No: '',
    };

    void handleSaveEntry([investEntry, withdrawEntry]);
  };

  const handleDeleteEntry = async (id: string) => {
    const target = entriesRef.current.find((e) => e.id === id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    if (editingEntry?.id === id) {
      setEditingEntry(null);
    }
    if (target) {
      setDeletedUndo({ entry: target, expiresAt: Date.now() + 8000 });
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

  const handleUndoDelete = async () => {
    if (!deletedUndo) return;
    const restored: FinanceEntry = {
      ...deletedUndo.entry,
      syncStatus: 'local',
    };
    setDeletedUndo(null);
    setPendingDeletes((prev) => prev.filter((id) => id !== restored.id));
    setEntries((prev) =>
      prev.some((e) => e.id === restored.id) ? prev : [restored, ...prev]
    );
    await pushUpdatedEntriesToSheet([restored]);
  };

  const handleBuildBackupPayload = useCallback((): FullAppBackup => {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      entries,
      accounts,
      customCategories,
      hiddenCategories,
      customSubCategories,
      hiddenSubCategories,
    };
  }, [
    entries,
    accounts,
    customCategories,
    hiddenCategories,
    customSubCategories,
    hiddenSubCategories,
  ]);

  const handleRestoreBackup = useCallback((backup: FullAppBackup) => {
    const restoredEntries = (backup.entries || []).map((e) => ({
      ...e,
      syncStatus: 'local' as const,
    }));
    setEntries(restoredEntries);

    if (Array.isArray(backup.accounts) && backup.accounts.length > 0) {
      setAccounts(
        Array.from(
          new Set(
            [...DEFAULT_ACCOUNTS, ...backup.accounts].filter(
              (a) => typeof a === 'string' && a.trim() !== '' && a !== DIRECT_SETTLEMENT_ACCOUNT
            )
          )
        )
      );
    }
    if (Array.isArray(backup.customCategories)) {
      setCustomCategories(backup.customCategories);
    }
    if (Array.isArray(backup.hiddenCategories)) {
      setHiddenCategories(backup.hiddenCategories);
    }
    if (backup.customSubCategories && typeof backup.customSubCategories === 'object') {
      setCustomSubCategories(backup.customSubCategories);
    }
    if (backup.hiddenSubCategories && typeof backup.hiddenSubCategories === 'object') {
      setHiddenSubCategories(backup.hiddenSubCategories);
    }
    setPendingDeletes([]);
    setEditingEntry(null);
    setSelectedAccountFilter('ALL');
  }, []);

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
      <div className="no-print">
        <Header
          onOpenSheetsModal={() => setIsSheetsModalOpen(true)}
          hasWebhook={hasWebhook}
        />
      </div>

      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6 sm:space-y-8 ${
          statementParty ? 'no-print' : ''
        }`}
      >
        <div className="no-print">
          <PWAInstallButton variant="banner" />
        </div>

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
          onOpenPartyStatement={setStatementParty}
          onStartPartnerAction={handleStartPartnerAction}
          onDirectEqualizePartners={handleDirectEqualizePartners}
          selectedAccountFilter={selectedAccountFilter}
          onSelectAccountFilter={setSelectedAccountFilter}
          hasWebhook={hasWebhook}
          isSyncing={isSyncing}
          lastSyncedAt={sheetSettings.lastSyncedAt}
          onTwoWaySync={() => void performTwoWaySync()}
        />

        {/* Main 2-Column Workspace: Quick Entry + Records & Breakdowns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 no-print">
            <QuickEntryForm
              entries={entries}
              accounts={accounts}
              customCategories={customCategories}
              hiddenCategories={hiddenCategories}
              customSubCategories={customSubCategories}
              hiddenSubCategories={hiddenSubCategories}
              udharParties={udharSummary.parties}
              repayPrefill={repayPrefill}
              partnerPrefill={partnerPrefill}
              onAddAccount={handleAddAccount}
              onAddSubCategory={handleAddSubCategory}
              onOpenManageLists={() => setIsManageListsOpen(true)}
              onSaveEntry={handleSaveEntry}
              editingEntry={editingEntry}
              onCancelEdit={() => setEditingEntry(null)}
            />
          </div>

          <div className="lg:col-span-7 print-clean-card">
            <RecordsSection
              entries={entries}
              accounts={accounts}
              customCategories={customCategories}
              customSubCategories={customSubCategories}
              accountSummaries={summary.accounts}
              udharSummary={udharSummary}
              onStartUdharRepay={handleStartUdharRepay}
              onOpenPartyStatement={setStatementParty}
              selectedAccountFilter={selectedAccountFilter}
              onSelectAccountFilter={setSelectedAccountFilter}
              onEditEntry={setEditingEntry}
              onDeleteEntry={handleDeleteEntry}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>EVS Public School · Finance &amp; Cash Ledger</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsManageListsOpen(true)}
              className="text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
            >
              Manage Categories &amp; Persons
            </button>
            <button
              type="button"
              onClick={() => setIsSheetsModalOpen(true)}
              className="text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
            >
              Configure Google Sheets 2-Way Sync
            </button>
          </div>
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
        onBuildBackupPayload={handleBuildBackupPayload}
        onRestoreBackup={handleRestoreBackup}
        onLoadSampleData={handleLoadSampleData}
        onClearAllData={handleClearAllData}
      />

      <ManageListsModal
        isOpen={isManageListsOpen}
        onClose={() => setIsManageListsOpen(false)}
        entries={entries}
        accounts={accounts}
        customCategories={customCategories}
        hiddenCategories={hiddenCategories}
        customSubCategories={customSubCategories}
        hiddenSubCategories={hiddenSubCategories}
        onAddCategory={handleAddCategory}
        onRenameCategory={handleRenameCategory}
        onToggleHideCategory={handleToggleHideCategory}
        onDeleteOrMergeCategory={handleDeleteOrMergeCategory}
        onAddSubCategory={handleAddSubCategory}
        onRenameSubCategory={handleRenameSubCategory}
        onToggleHideSubCategory={handleToggleHideSubCategory}
        onDeleteSubCategory={handleDeleteSubCategory}
        onAddAccount={handleAddAccount}
        onRenameAccount={handleRenameAccount}
        onDeleteAccount={handleDeleteAccount}
      />

      <PartyStatementModal
        partyName={statementParty}
        partySummary={statementPartySummary}
        entries={entries}
        onClose={() => setStatementParty(null)}
        onStartRepay={handleStartUdharRepay}
      />

      {/* Undo Delete Toast */}
      {deletedUndo && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-3 max-w-[92vw] no-print"
        >
          <span className="text-xs sm:text-sm truncate">
            Deleted: <strong>{deletedUndo.entry.Description}</strong>
          </span>
          <button
            type="button"
            onClick={() => void handleUndoDelete()}
            className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo · वापस लाएं</span>
          </button>
          <button
            type="button"
            onClick={() => setDeletedUndo(null)}
            aria-label="Dismiss undo"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="no-print">
        <OfflineIndicator />
      </div>
    </div>
  );
}
