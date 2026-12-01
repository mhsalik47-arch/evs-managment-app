/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QuickEntryForm } from './components/QuickEntryForm';
import { RecordsSection } from './components/RecordsSection';
import { SheetsModal } from './components/SheetsModal';
import { SummaryDashboard } from './components/SummaryDashboard';
import { DEFAULT_ACCOUNTS, SAMPLE_ENTRIES } from './data/constants';
import { FinanceEntry, SheetSettings } from './types/finance';
import {
  calculateFinancialSummary,
  isValidHttpsUrl,
  syncToGoogleSheet,
} from './utils/finance';

const STORAGE_KEYS = {
  ENTRIES: 'evs_school_finance_entries_v1',
  ACCOUNTS: 'evs_school_finance_accounts_v1',
  SETTINGS: 'evs_school_sheet_settings_v1',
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

export default function App() {
  const [entries, setEntries] = useState<FinanceEntry[]>(loadInitialEntries);
  const [accounts, setAccounts] = useState<string[]>(loadInitialAccounts);
  const [sheetSettings, setSheetSettings] = useState<SheetSettings>(
    loadInitialSettings
  );
  const [selectedAccountFilter, setSelectedAccountFilter] = useState<string>('ALL');
  const [editingEntry, setEditingEntry] = useState<FinanceEntry | null>(null);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);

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
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(sheetSettings));
    } catch {
      // Ignore quota errors
    }
  }, [sheetSettings]);

  const summary = useMemo(
    () => calculateFinancialSummary(entries, accounts),
    [entries, accounts]
  );

  const handleAddAccount = (newName: string) => {
    const clean = newName.trim();
    if (!clean) return;
    setAccounts((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
  };

  const handleSaveEntry = async (
    data: Omit<FinanceEntry, 'id' | 'Created_At' | 'syncStatus'>,
    editingId?: string
  ) => {
    if (editingId) {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...data,
                syncStatus: 'local',
              }
            : item
        )
      );
      setEditingEntry(null);
      return;
    }

    const newEntry: FinanceEntry = {
      ...data,
      id: `evs-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      Created_At: new Date().toISOString(),
      syncStatus: 'local',
    };

    setEntries((prev) => [newEntry, ...prev]);

    if (
      sheetSettings.autoSync &&
      isValidHttpsUrl(sheetSettings.webhookUrl)
    ) {
      const res = await syncToGoogleSheet(sheetSettings.webhookUrl, newEntry);
      if (res.ok) {
        setEntries((prev) =>
          prev.map((item) =>
            item.id === newEntry.id ? { ...item, syncStatus: 'synced' } : item
          )
        );
      }
    }
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    if (editingEntry?.id === id) {
      setEditingEntry(null);
    }
  };

  const handleMarkAllSynced = () => {
    setEntries((prev) => prev.map((e) => ({ ...e, syncStatus: 'synced' })));
  };

  const handleLoadSampleData = () => {
    setEntries(SAMPLE_ENTRIES);
    setAccounts([...DEFAULT_ACCOUNTS]);
    setSelectedAccountFilter('ALL');
  };

  const handleClearAllData = () => {
    setEntries([]);
    setEditingEntry(null);
    setSelectedAccountFilter('ALL');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        onOpenSheetsModal={() => setIsSheetsModalOpen(true)}
        hasWebhook={isValidHttpsUrl(sheetSettings.webhookUrl)}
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
          selectedAccountFilter={selectedAccountFilter}
          onSelectAccountFilter={setSelectedAccountFilter}
        />

        {/* Main 2-Column Workspace: Quick Entry + Records & Breakdowns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <QuickEntryForm
              accounts={accounts}
              onAddAccount={handleAddAccount}
              onSaveEntry={handleSaveEntry}
              editingEntry={editingEntry}
              onCancelEdit={() => setEditingEntry(null)}
            />
          </div>

          <div className="lg:col-span-7">
            <RecordsSection
              entries={entries}
              accounts={accounts}
              accountSummaries={summary.accounts}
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
            Configure Google Sheets Sync
          </button>
        </div>
      </footer>

      <SheetsModal
        isOpen={isSheetsModalOpen}
        onClose={() => setIsSheetsModalOpen(false)}
        settings={sheetSettings}
        onSaveSettings={setSheetSettings}
        entries={entries}
        onMarkAllSynced={handleMarkAllSynced}
        onLoadSampleData={handleLoadSampleData}
        onClearAllData={handleClearAllData}
      />

      <OfflineIndicator />
    </div>
  );
}
