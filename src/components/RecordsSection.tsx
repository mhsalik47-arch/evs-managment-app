import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileDown,
  FileText,
  HandCoins,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  CATEGORIES,
  LOAN_REPAID_CATEGORY,
  LOAN_TAKEN_CATEGORY,
  PARTNER_INVESTMENT_CATEGORY,
  SUB_CATEGORIES,
  TRANSFER_CATEGORY,
} from '../data/constants';
import {
  AccountSummary,
  CategoryOption,
  EntryType,
  FinanceEntry,
  UdharSummary,
} from '../types/finance';
import {
  buildWhatsAppSummary,
  calculateCategoryBreakdown,
  calculatePartnerShares,
  exportEntriesToCsv,
  formatDateDisplay,
  formatINR,
  formatMonthLabel,
  getAccountHindi,
  getCategoryHindi,
  getMonthKey,
  getSubCategoryHindi,
  getTodayISO,
} from '../utils/finance';
import { exportLedgerPdf } from '../utils/pdfExport';

interface RecordsSectionProps {
  entries: FinanceEntry[];
  accounts: string[];
  customCategories: CategoryOption[];
  customSubCategories?: Record<string, string[]>;
  accountSummaries: AccountSummary[];
  udharSummary: UdharSummary;
  onStartUdharRepay: (party: string, amount: number) => void;
  onOpenPartyStatement: (party: string) => void;
  selectedAccountFilter: string;
  onSelectAccountFilter: (account: string) => void;
  onEditEntry: (entry: FinanceEntry) => void;
  onDeleteEntry: (id: string) => void;
}

type ActiveTab =
  | 'records'
  | 'udhar-ledger'
  | 'partner-share'
  | 'person-ledger'
  | 'category-split';

export function RecordsSection({
  entries,
  accounts,
  customCategories,
  customSubCategories = {},
  accountSummaries,
  udharSummary,
  onStartUdharRepay,
  onOpenPartyStatement,
  selectedAccountFilter,
  onSelectAccountFilter,
  onEditEntry,
  onDeleteEntry,
}: RecordsSectionProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('records');
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('ALL');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | EntryType>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [subCategoryFilter, setSubCategoryFilter] = useState<string>('ALL');
  const [breakdownType, setBreakdownType] = useState<'Expense' | 'Cash In'>('Expense');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [downloadedPdf, setDownloadedPdf] = useState(false);

  const allCategoriesList = useMemo(() => {
    const map = new Map<string, CategoryOption>();
    CATEGORIES.forEach((c) => map.set(c.en, c));
    customCategories.forEach((c) => map.set(c.en, c));
    return Array.from(map.values());
  }, [customCategories]);

  const availableSubCategoryFilters = useMemo(() => {
    if (categoryFilter === 'ALL') return [];
    const set = new Set<string>();
    (SUB_CATEGORIES[categoryFilter] || []).forEach((s) => set.add(s.en));
    (customSubCategories[categoryFilter] || []).forEach((s) => set.add(s));
    entries.forEach((e) => {
      if (e.Category === categoryFilter && e.Sub_Category?.trim()) {
        set.add(e.Sub_Category.trim());
      }
    });
    return Array.from(set);
  }, [categoryFilter, customSubCategories, entries]);

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    entries.forEach((e) => {
      if (e.Date) months.add(getMonthKey(e.Date));
    });
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return [...entries]
      .sort((a, b) => {
        if (a.Date !== b.Date) return b.Date.localeCompare(a.Date);
        return b.Created_At.localeCompare(a.Created_At);
      })
      .filter((entry) => {
        if (monthFilter !== 'ALL' && getMonthKey(entry.Date) !== monthFilter) {
          return false;
        }
        if (fromDate && entry.Date < fromDate) {
          return false;
        }
        if (toDate && entry.Date > toDate) {
          return false;
        }
        if (typeFilter !== 'ALL' && entry.Type !== typeFilter) {
          return false;
        }
        if (categoryFilter !== 'ALL' && entry.Category !== categoryFilter) {
          return false;
        }
        if (
          subCategoryFilter !== 'ALL' &&
          (entry.Sub_Category || '').trim() !== subCategoryFilter
        ) {
          return false;
        }

        if (selectedAccountFilter === 'SCHOOL_COMBINED') {
          const involvesSchool =
            entry.Account === 'School Cash' ||
            entry.Account === 'Online / Bank' ||
            entry.From_Account === 'School Cash' ||
            entry.From_Account === 'Online / Bank' ||
            entry.To_Account === 'School Cash' ||
            entry.To_Account === 'Online / Bank';
          if (!involvesSchool) return false;
        } else if (selectedAccountFilter !== 'ALL') {
          const matchesAcc =
            entry.Account === selectedAccountFilter ||
            entry.From_Account === selectedAccountFilter ||
            entry.To_Account === selectedAccountFilter;
          if (!matchesAcc) return false;
        }

        if (q) {
          const haystack = [
            entry.Description,
            entry.Category,
            entry.Sub_Category || '',
            entry.Bill_No || '',
            entry.Account,
            entry.From_Account,
            entry.To_Account,
            entry.Payment_Mode,
            String(entry.Amount),
            entry.Date,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      });
  }, [
    entries,
    monthFilter,
    fromDate,
    toDate,
    typeFilter,
    categoryFilter,
    subCategoryFilter,
    selectedAccountFilter,
    searchQuery,
  ]);

  const filteredTotals = useMemo(() => {
    let cashIn = 0;
    let expense = 0;
    let transfer = 0;
    let udhar = 0;
    for (const e of filteredEntries) {
      if (e.Type === 'Cash In') cashIn += e.Amount;
      else if (e.Type === 'Expense') expense += e.Amount;
      else if (e.Type === 'Transfer') transfer += e.Amount;
      else if (e.Type === 'Udhar') udhar += e.Amount;
    }
    return { cashIn, expense, transfer, udhar };
  }, [filteredEntries]);

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(filteredEntries, breakdownType, customCategories),
    [filteredEntries, breakdownType, customCategories]
  );

  const partnerBreakdown = useMemo(() => {
    const scoped = entries.filter((e) => {
      if (monthFilter !== 'ALL' && getMonthKey(e.Date) !== monthFilter) return false;
      if (fromDate && e.Date < fromDate) return false;
      if (toDate && e.Date > toDate) return false;
      return true;
    });
    return calculatePartnerShares(scoped, accounts);
  }, [entries, accounts, monthFilter, fromDate, toDate]);

  const totalBreakdownAmount = useMemo(
    () => categoryBreakdown.reduce((sum, item) => sum + item.amount, 0),
    [categoryBreakdown]
  );

  const headComparisons = useMemo(() => {
    let booksExpense = 0;
    let booksIncome = 0;
    let teachersExpense = 0;
    let transportExpense = 0;
    let transportIncome = 0;

    for (const e of filteredEntries) {
      const amt = Number(e.Amount) || 0;
      if (e.Type === 'Expense' && e.Category === 'Books & Stationery') booksExpense += amt;
      if (e.Type === 'Cash In' && e.Category === 'Books & Uniform Sale') booksIncome += amt;
      if (e.Type === 'Expense' && e.Category === 'Teachers & Staff') teachersExpense += amt;
      if (e.Type === 'Expense' && e.Category === 'Transport & Fuel') transportExpense += amt;
      if (e.Type === 'Cash In' && e.Category === 'Transport & Van Fees') transportIncome += amt;
    }

    return {
      booksExpense,
      booksIncome,
      booksNet: booksIncome - booksExpense,
      teachersExpense,
      transportExpense,
      transportIncome,
      transportNet: transportIncome - transportExpense,
    };
  }, [filteredEntries]);

  const periodLabel = useMemo(() => {
    if (fromDate || toDate) {
      const start = fromDate ? formatDateDisplay(fromDate) : 'Beginning';
      const end = toDate ? formatDateDisplay(toDate) : 'Today';
      return `${start} – ${end}`;
    }
    if (monthFilter !== 'ALL') {
      return formatMonthLabel(monthFilter);
    }
    return 'All Time · पूरा हिसाब';
  }, [fromDate, toDate, monthFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    monthFilter !== 'ALL' ||
    fromDate !== '' ||
    toDate !== '' ||
    typeFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    subCategoryFilter !== 'ALL' ||
    selectedAccountFilter !== 'ALL';

  const resetAllFilters = () => {
    setSearchQuery('');
    setMonthFilter('ALL');
    setFromDate('');
    setToDate('');
    setTypeFilter('ALL');
    setCategoryFilter('ALL');
    setSubCategoryFilter('ALL');
    onSelectAccountFilter('ALL');
  };

  const applyDatePreset = (preset: 'all' | 'today' | 'week' | 'month') => {
    const today = getTodayISO();
    setMonthFilter('ALL');
    if (preset === 'all') {
      setFromDate('');
      setToDate('');
      return;
    }
    if (preset === 'today') {
      setFromDate(today);
      setToDate(today);
      return;
    }
    if (preset === 'week') {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      const offsetMs = d.getTimezoneOffset() * 60000;
      const weekAgo = new Date(d.getTime() - offsetMs).toISOString().split('T')[0];
      setFromDate(weekAgo);
      setToDate(today);
      return;
    }
    if (preset === 'month') {
      setFromDate(`${today.slice(0, 7)}-01`);
      setToDate(today);
    }
  };

  const handleCopyWhatsApp = async () => {
    const text = buildWhatsAppSummary({
      periodLabel,
      entries: filteredEntries,
      allEntries: entries,
      accounts,
      customCategories,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleDownloadPdf = () => {
    try {
      exportLedgerPdf({
        periodLabel,
        selectedAccountFilter,
        entries: filteredEntries,
        allEntries: entries,
        accounts,
        customCategories,
      });
      setDownloadedPdf(true);
      setTimeout(() => setDownloadedPdf(false), 2000);
    } catch {
      setDownloadedPdf(false);
    }
  };

  return (
    <section
      id="records"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden scroll-mt-20 print-clean-card"
    >
      {/* Print-only Report Banner */}
      <div className="print-only p-4 border-b border-slate-300">
        <div className="flex items-baseline justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">EVS PUBLIC SCHOOL — Financial Report</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Period: {periodLabel} · Entries: {filteredEntries.length}
              {selectedAccountFilter !== 'ALL' ? ` · Account: ${selectedAccountFilter}` : ''}
            </p>
          </div>
          <p className="text-xs text-slate-500">Printed: {formatDateDisplay(getTodayISO())}</p>
        </div>
        <div className="mt-2 flex gap-6 text-xs font-semibold">
          <span>Cash In: {formatINR(filteredTotals.cashIn)}</span>
          <span>Expense: {formatINR(filteredTotals.expense)}</span>
          <span>Net: {formatINR(filteredTotals.cashIn - filteredTotals.expense)}</span>
        </div>
      </div>

      {/* Segmented View Tabs + WhatsApp / Print / Export CSV */}
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col gap-3 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Ledger Views"
            className="inline-flex items-center p-1 bg-slate-100 rounded-xl self-start max-w-full overflow-x-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'records'}
              onClick={() => setActiveTab('records')}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'records'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Records ({filteredEntries.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'udhar-ledger'}
              onClick={() => setActiveTab('udhar-ledger')}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'udhar-ledger'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Udhar / Loan · उधार
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'partner-share'}
              onClick={() => setActiveTab('partner-share')}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'partner-share'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Partner % · पार्टनर
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'person-ledger'}
              onClick={() => setActiveTab('person-ledger')}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'person-ledger'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Person Ledger
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'category-split'}
              onClick={() => setActiveTab('category-split')}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'category-split'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Category Split
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              disabled={entries.length === 0}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-40 text-xs font-semibold text-emerald-900 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>WhatsApp Summary</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={entries.length === 0}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              {downloadedPdf ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>PDF Saved!</span>
                </>
              ) : (
                <>
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Save PDF · पीडीएफ</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => exportEntriesToCsv(filteredEntries)}
              disabled={filteredEntries.length === 0}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filters Toolbar (Visible in Records & Category Split) */}
      {(activeTab === 'records' || activeTab === 'category-split') && (
        <div className="p-4 sm:px-5 bg-slate-50/70 border-b border-slate-200 space-y-3 no-print">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, bill no., description, or amount... (नाम, बिल नं, विवरण या रकम खोजें)"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          {/* 4 Filters Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <select
              aria-label="Filter by Month"
              value={monthFilter}
              onChange={(e) => {
                setMonthFilter(e.target.value);
                if (e.target.value !== 'ALL') {
                  setFromDate('');
                  setToDate('');
                }
              }}
              className="min-h-[42px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="ALL">All Months · सभी महीने</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Entry Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'ALL' | EntryType)}
              className="min-h-[42px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="ALL">All Types · सभी प्रकार</option>
              <option value="Cash In">Cash In · आमद</option>
              <option value="Expense">Expense · खर्च</option>
              <option value="Transfer">Transfer · लेन-देन</option>
              <option value="Udhar">Udhar Bill · बकाया बिल</option>
            </select>

            <select
              aria-label="Filter by Category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setSubCategoryFilter('ALL');
              }}
              className="min-h-[42px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="ALL">All Categories · सभी मद</option>
              {allCategoriesList.map((cat) => (
                <option key={cat.id} value={cat.en}>
                  {cat.shortEn}
                </option>
              ))}
              <option value={TRANSFER_CATEGORY}>Transfer / Settlement</option>
            </select>

            <select
              aria-label="Filter by Account or Person"
              value={selectedAccountFilter}
              onChange={(e) => onSelectAccountFilter(e.target.value)}
              className="min-h-[42px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="ALL">All Accounts · सभी खाते</option>
              <option value="SCHOOL_COMBINED">School Cash / Online (Both)</option>
              {accounts.map((acc) => (
                <option key={acc} value={acc}>
                  {acc}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range Filter + Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 flex-1 min-w-[230px]">
              <input
                type="date"
                aria-label="From Date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setMonthFilter('ALL');
                }}
                className="flex-1 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              <span className="text-xs text-slate-400">to</span>
              <input
                type="date"
                aria-label="To Date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setMonthFilter('ALL');
                }}
                className="flex-1 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: 'All Time' },
                { id: 'today' as const, label: 'Today' },
                { id: 'week' as const, label: '7 Days' },
                { id: 'month' as const, label: 'This Month' },
              ].map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyDatePreset(preset.id)}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {availableSubCategoryFilters.length > 0 && (
            <div>
              <select
                aria-label="Filter by Sub-Category"
                value={subCategoryFilter}
                onChange={(e) => setSubCategoryFilter(e.target.value)}
                className="w-full sm:w-auto min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="ALL">
                  All Sub-Categories in {categoryFilter} · सभी सब-कैटेगरी
                </option>
                {availableSubCategoryFilters.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub} ({getSubCategoryHindi(sub, categoryFilter)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Filtered Summary Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                In: <strong className="font-mono-num text-emerald-700">{formatINR(filteredTotals.cashIn)}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Out: <strong className="font-mono-num text-rose-700">{formatINR(filteredTotals.expense)}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Transfers: <strong className="font-mono-num text-blue-700">{formatINR(filteredTotals.transfer)}</strong>
              </span>
              {filteredTotals.udhar > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Udhar Bills: <strong className="font-mono-num text-amber-700">{formatINR(filteredTotals.udhar)}</strong>
                  </span>
                </>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-950 underline underline-offset-2 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: RECORDS LIST */}
      {activeTab === 'records' && (
        <div>
          {filteredEntries.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-slate-800">
                No matching entries found · कोई एंट्री नहीं मिली
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Try clearing filters or add a new entry from the Quick Entry panel.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 min-h-[40px] px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredEntries.map((entry) => {
                const isCashIn = entry.Type === 'Cash In';
                const isExpense = entry.Type === 'Expense';
                const isUdhar = entry.Type === 'Udhar';
                const isConfirmingDelete = confirmDeleteId === entry.id;

                const accountDisplay =
                  entry.Type === 'Transfer'
                    ? `${entry.From_Account} → ${entry.To_Account}`
                    : entry.Type === 'Udhar'
                      ? `Party: ${entry.From_Account || '—'} (Unpaid Bill)`
                      : entry.Type === 'Cash In' &&
                          entry.Category === PARTNER_INVESTMENT_CATEGORY &&
                          entry.From_Account
                        ? `By ${entry.From_Account} → ${entry.Account}`
                        : entry.Type === 'Cash In' &&
                            entry.Category === LOAN_TAKEN_CATEGORY &&
                            entry.From_Account
                          ? `Loan from ${entry.From_Account} → ${entry.Account}`
                          : entry.Type === 'Expense' &&
                              entry.Category === LOAN_REPAID_CATEGORY &&
                              entry.To_Account
                            ? `${entry.Account} → Repaid to ${entry.To_Account}`
                            : entry.Account;

                return (
                  <div
                    key={entry.id}
                    className="p-4 sm:px-5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    {/* Left: Type Icon + Main Info */}
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isCashIn
                            ? 'bg-emerald-50 text-emerald-700'
                            : isExpense
                              ? 'bg-rose-50 text-rose-700'
                              : isUdhar
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {isCashIn ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : isExpense ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : isUdhar ? (
                          <HandCoins className="w-4 h-4" />
                        ) : (
                          <ArrowLeftRight className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 break-words">
                          {entry.Description}
                        </p>
                        {/* Clean Unboxed Metadata Line (Zero-Pill Rule) */}
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span className="font-medium text-slate-700">
                            {formatDateDisplay(entry.Date)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {entry.Type === 'Cash In'
                              ? 'Cash In (आमद)'
                              : entry.Type === 'Expense'
                                ? 'Expense (खर्च)'
                                : entry.Type === 'Udhar'
                                  ? 'Udhar Bill (बकाया बिल)'
                                  : 'Transfer (लेन-देन)'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {entry.Category} ({getCategoryHindi(entry.Category, customCategories)})
                            {entry.Sub_Category ? ` › ${entry.Sub_Category}` : ''}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700">
                            {accountDisplay}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.Payment_Mode}</span>
                          {entry.Bill_No && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-num text-slate-700">
                                Bill #{entry.Bill_No}
                              </span>
                            </>
                          )}
                          {entry.syncStatus === 'synced' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-700">Synced</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Tabular Amount + Edit / Delete */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0 shrink-0">
                      <span
                        className={`text-base sm:text-lg font-bold font-mono-num ${
                          isCashIn
                            ? 'text-emerald-700'
                            : isExpense
                              ? 'text-rose-700'
                              : isUdhar
                                ? 'text-amber-700'
                                : 'text-blue-700'
                        }`}
                      >
                        {isCashIn ? '+' : isExpense ? '-' : ''}
                        {formatINR(entry.Amount)}
                      </span>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5 no-print">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteEntry(entry.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-100 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 no-print">
                          <button
                            type="button"
                            aria-label={`Edit ${entry.Description}`}
                            onClick={() => {
                              onEditEntry(entry);
                              document
                                .getElementById('quick-entry')
                                ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="min-h-[40px] min-w-[40px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${entry.Description}`}
                            onClick={() => setConfirmDeleteId(entry.id)}
                            className="min-h-[40px] min-w-[40px] rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 1B: UDHAR & LOAN LEDGER */}
      {activeTab === 'udhar-ledger' && (
        <div id="breakdown" className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Loan &amp; Udhar Ledger · उधार व बकाया बिल खाता
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Taken / Bills:{' '}
                <strong className="font-mono-num text-slate-900">
                  {formatINR(udharSummary.totalTaken)}
                </strong>{' '}
                · Repaid:{' '}
                <strong className="font-mono-num text-emerald-700">
                  {formatINR(udharSummary.totalRepaid)}
                </strong>{' '}
                · Remaining:{' '}
                <strong
                  className={`font-mono-num ${
                    udharSummary.totalRemaining > 0
                      ? 'text-rose-700'
                      : 'text-emerald-700'
                  }`}
                >
                  {formatINR(udharSummary.totalRemaining)}
                </strong>
              </p>
            </div>
          </div>

          {udharSummary.parties.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 border border-slate-200 rounded-xl bg-slate-50">
              No Loan or Udhar entries yet. Choose{' '}
              <strong>Udhar / Loan (उधार / लोन)</strong> in Quick Entry to add a
              cash loan or credit bill.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Party / Lender · नाम</th>
                    <th className="py-3 px-3 text-right">Cash Loan · नकद</th>
                    <th className="py-3 px-3 text-right">Credit Bill · बिल</th>
                    <th className="py-3 px-3 text-right">Repaid · वापसी</th>
                    <th className="py-3 px-3 text-right">Remaining · बाकी</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {udharSummary.parties.map((p) => (
                    <tr key={p.party} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">
                          {p.party}
                        </div>
                        <div className="text-xs text-slate-500">
                          {p.kind === 'credit'
                            ? 'Credit Bill · बकाया बिल'
                            : p.kind === 'mixed'
                              ? 'Cash Loan + Credit Bill'
                              : 'Cash Loan · नकद उधार'}{' '}
                          · {p.entryCount} {p.entryCount === 1 ? 'entry' : 'entries'}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num text-slate-700">
                        {formatINR(p.cashLoanTaken)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num text-amber-700">
                        {formatINR(p.creditBillTaken)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num text-emerald-700">
                        {formatINR(p.totalRepaid)}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono-num font-bold ${
                          p.remaining > 0 ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {p.remaining > 0
                          ? formatINR(p.remaining)
                          : '₹0 (Settled)'}
                      </td>
                      <td className="py-3 px-4 text-right no-print">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenPartyStatement(p.party)}
                            className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Statement</span>
                          </button>
                          {p.remaining > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                onStartUdharRepay(p.party, p.remaining)
                              }
                              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                            >
                              Pay · चुकाएं
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery(p.party);
                              setActiveTab('records');
                            }}
                            className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-2 cursor-pointer"
                          >
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PERSON-WISE LEDGER SUMMARY */}
      {activeTab === 'person-ledger' && (
        <div id="breakdown" className="p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Person & Account Ledger Summary · व्यक्ति-वार पूरा हिसाब
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Opening + Cash In + Transfers Received − Expenses − Transfers Given = Current Balance
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Account / Person</th>
                  <th className="py-3 px-3 text-right">Cash In</th>
                  <th className="py-3 px-3 text-right">Transfer In</th>
                  <th className="py-3 px-3 text-right">Expense</th>
                  <th className="py-3 px-3 text-right">Transfer Out</th>
                  <th className="py-3 px-4 text-right">Current Balance</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {accountSummaries.map((acc) => (
                  <tr key={acc.name} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{acc.name}</div>
                      <div className="text-xs text-slate-500">
                        {getAccountHindi(acc.name)} · {acc.entryCount} entries
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-emerald-700">
                      {formatINR(acc.totalIn)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-blue-700">
                      {formatINR(acc.transferIn)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-rose-700">
                      {formatINR(acc.totalOut)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-slate-600">
                      {formatINR(acc.transferOut)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono-num font-bold ${
                        acc.balance >= 0 ? 'text-slate-900' : 'text-rose-700'
                      }`}
                    >
                      {formatINR(acc.balance)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectAccountFilter(acc.name);
                          setActiveTab('records');
                        }}
                        className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-2 cursor-pointer"
                      >
                        View Entries
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2B: PARTNER INVESTMENT SHARE (%) */}
      {activeTab === 'partner-share' && (
        <div id="breakdown" className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Partner Investment &amp; Share (%) · पार्टनर निवेश व हिस्सेदारी
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Total Invested ({monthFilter === 'ALL' ? 'All Time' : formatMonthLabel(monthFilter)}):{' '}
                <strong className="font-mono-num text-slate-900">
                  {formatINR(partnerBreakdown.totalInvested)}
                </strong>
              </p>
            </div>

            <select
              aria-label="Filter Partner Share by Month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700 self-start sm:self-auto"
            >
              <option value="ALL">All Months · सभी महीने</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
          </div>

          {partnerBreakdown.totalInvested === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 border border-slate-200 rounded-xl bg-slate-50">
              No Partner Investment entries for this period. Select <strong>Cash In → Partner Investment</strong> in Quick Entry to log partner capital.
            </div>
          ) : (
            <div className="space-y-3">
              {partnerBreakdown.partners.length >= 2 &&
                partnerBreakdown.partners[0].diffAmount > 0 && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                    <strong className="text-slate-900">
                      {partnerBreakdown.partners[0].partner}
                    </strong>{' '}
                    ने{' '}
                    <strong className="text-slate-900">
                      {partnerBreakdown.partners[0].comparedTo}
                    </strong>{' '}
                    से{' '}
                    <strong className="font-mono-num text-emerald-800">
                      {formatINR(partnerBreakdown.partners[0].diffAmount)} (
                      {partnerBreakdown.partners[0].diffPercentage}% शेयर)
                    </strong>{' '}
                    ज़्यादा लगाए हैं · बराबर होने के लिए{' '}
                    <strong className="text-slate-900">
                      {partnerBreakdown.partners[0].comparedTo}
                    </strong>{' '}
                    को{' '}
                    <strong className="font-mono-num text-rose-700">
                      {formatINR(partnerBreakdown.partners[0].diffAmount)}
                    </strong>{' '}
                    और लगाने होंगे।
                  </div>
                )}

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse min-w-[560px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Partner · पार्टनर</th>
                      <th className="py-3 px-3 text-right">Net Capital · कुल पूंजी</th>
                      <th className="py-3 px-3 text-right">Share % · हिस्सा</th>
                      <th className="py-3 px-3 text-right">Partner Gap · 50-50 बराबर</th>
                      <th className="py-3 px-4 text-right no-print">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {partnerBreakdown.partners.map((p) => {
                      const diff = Math.round(p.diffAmount);
                      return (
                        <tr key={p.partner} className="hover:bg-slate-50/80">
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">{p.partner}</div>
                            <div className="text-xs text-slate-500">
                              {getAccountHindi(p.partner)} · {p.entryCount} {p.entryCount === 1 ? 'entry' : 'entries'}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="font-mono-num font-bold text-slate-900">
                              {formatINR(p.investedAmount)}
                            </div>
                            {p.withdrawnAmount > 0 && (
                              <div className="text-[11px] font-mono-num text-slate-500">
                                In: {formatINR(p.grossInvested)} − Out: {formatINR(p.withdrawnAmount)}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="inline-flex flex-col items-end gap-1 min-w-[84px]">
                              <span className="font-mono-num font-bold text-emerald-800">
                                {p.percentage}%
                              </span>
                              <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-emerald-700 rounded-full"
                                  style={{
                                    width: `${p.investedAmount > 0 ? Math.max(p.percentage, 4) : 0}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-mono-num text-xs font-semibold ${
                              diff > 0
                                ? 'text-emerald-700'
                                : diff < 0
                                  ? 'text-rose-700'
                                  : 'text-slate-500'
                            }`}
                          >
                            <div>
                              {diff > 0
                                ? `+${formatINR(diff)} (+${p.diffPercentage}% ज़्यादा)`
                                : diff < 0
                                  ? `${formatINR(diff)} (${p.diffPercentage}% कम)`
                                  : '₹0 (बराबर)'}
                            </div>
                            {p.equalizeDirectAmount > 0 && (
                              <div className="text-[11px] text-amber-800 font-medium">
                                50-50 Settle: {formatINR(p.equalizeDirectAmount)}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right no-print">
                            <button
                              type="button"
                              onClick={() => {
                                setCategoryFilter('ALL');
                                setSubCategoryFilter('ALL');
                                onSelectAccountFilter(p.partner);
                                setActiveTab('records');
                              }}
                              className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-2 cursor-pointer"
                            >
                              View Entries
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CATEGORY-WISE BREAKDOWN */}
      {activeTab === 'category-split' && (
        <div id="breakdown" className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Category-Wise Breakdown · मद के अनुसार विवरण
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Total {breakdownType === 'Expense' ? 'Expense' : 'Cash In'} across filtered period:{' '}
                <strong className="font-mono-num text-slate-900">
                  {formatINR(totalBreakdownAmount)}
                </strong>
              </p>
            </div>

            <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setBreakdownType('Expense')}
                className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  breakdownType === 'Expense'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Expenses · खर्च
              </button>
              <button
                type="button"
                onClick={() => setBreakdownType('Cash In')}
                className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  breakdownType === 'Cash In'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cash In · आमद
              </button>
            </div>
          </div>

          {/* School Heads Comparison: Notebooks/Books, Teachers, Transport */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-xs font-semibold text-slate-800">
                Notebooks &amp; Books · किताब/नोटबुक
              </p>
              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-600">
                <span>In: <strong className="font-mono-num text-emerald-700">{formatINR(headComparisons.booksIncome)}</strong></span>
                <span>Out: <strong className="font-mono-num text-rose-700">{formatINR(headComparisons.booksExpense)}</strong></span>
              </div>
              <p className={`mt-1 text-xs font-mono-num font-bold ${headComparisons.booksNet >= 0 ? 'text-emerald-800' : 'text-slate-800'}`}>
                Net: {formatINR(headComparisons.booksNet)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-xs font-semibold text-slate-800">
                Teachers &amp; Staff · टीचर व स्टाफ
              </p>
              <p className="mt-1.5 text-base font-bold font-mono-num text-rose-700">
                {formatINR(headComparisons.teachersExpense)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Total teacher &amp; staff expense
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-xs font-semibold text-slate-800">
                Transport &amp; Van · वैन व ईंधन
              </p>
              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-600">
                <span>In: <strong className="font-mono-num text-emerald-700">{formatINR(headComparisons.transportIncome)}</strong></span>
                <span>Out: <strong className="font-mono-num text-rose-700">{formatINR(headComparisons.transportExpense)}</strong></span>
              </div>
              <p className={`mt-1 text-xs font-mono-num font-bold ${headComparisons.transportNet >= 0 ? 'text-emerald-800' : 'text-slate-800'}`}>
                Net: {formatINR(headComparisons.transportNet)}
              </p>
            </div>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No {breakdownType === 'Expense' ? 'expense' : 'income'} records in the current filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="p-3.5 sm:px-4 bg-white">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {item.category}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.labelHi} · {item.count} {item.count === 1 ? 'entry' : 'entries'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm sm:text-base font-bold font-mono-num text-slate-900">
                        {formatINR(item.amount)}
                      </p>
                      <p className="text-xs font-mono-num text-slate-500">
                        {item.percentage}%
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        breakdownType === 'Expense' ? 'bg-rose-600' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${Math.max(item.percentage, 2)}%` }}
                    />
                  </div>

                  {item.subCategories.length > 0 && (
                    <div className="mt-3 pl-3 sm:pl-4 border-l-2 border-slate-200 space-y-1.5">
                      {item.subCategories.map((sub) => (
                        <div
                          key={sub.subCategory}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0 text-slate-700 truncate">
                            <span className="font-medium text-slate-800">
                              ↳ {sub.subCategory}
                            </span>{' '}
                            <span className="text-slate-500">
                              ({sub.labelHi}) · {sub.count}{' '}
                              {sub.count === 1 ? 'entry' : 'entries'}
                            </span>
                          </div>
                          <div className="font-mono-num text-slate-800 font-semibold shrink-0">
                            {formatINR(sub.amount)}{' '}
                            <span className="text-slate-400 font-normal">
                              ({sub.percentage}%)
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
