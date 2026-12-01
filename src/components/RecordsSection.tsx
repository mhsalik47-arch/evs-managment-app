import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Download,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, TRANSFER_CATEGORY } from '../data/constants';
import { AccountSummary, EntryType, FinanceEntry } from '../types/finance';
import {
  calculateCategoryBreakdown,
  exportEntriesToCsv,
  formatDateDisplay,
  formatINR,
  formatMonthLabel,
  getAccountHindi,
  getCategoryHindi,
  getMonthKey,
} from '../utils/finance';

interface RecordsSectionProps {
  entries: FinanceEntry[];
  accounts: string[];
  accountSummaries: AccountSummary[];
  selectedAccountFilter: string;
  onSelectAccountFilter: (account: string) => void;
  onEditEntry: (entry: FinanceEntry) => void;
  onDeleteEntry: (id: string) => void;
}

type ActiveTab = 'records' | 'person-ledger' | 'category-split';

export function RecordsSection({
  entries,
  accounts,
  accountSummaries,
  selectedAccountFilter,
  onSelectAccountFilter,
  onEditEntry,
  onDeleteEntry,
}: RecordsSectionProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('records');
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | EntryType>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [breakdownType, setBreakdownType] = useState<'Expense' | 'Cash In'>('Expense');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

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
        if (typeFilter !== 'ALL' && entry.Type !== typeFilter) {
          return false;
        }
        if (categoryFilter !== 'ALL' && entry.Category !== categoryFilter) {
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
    typeFilter,
    categoryFilter,
    selectedAccountFilter,
    searchQuery,
  ]);

  const filteredTotals = useMemo(() => {
    let cashIn = 0;
    let expense = 0;
    let transfer = 0;
    for (const e of filteredEntries) {
      if (e.Type === 'Cash In') cashIn += e.Amount;
      else if (e.Type === 'Expense') expense += e.Amount;
      else transfer += e.Amount;
    }
    return { cashIn, expense, transfer };
  }, [filteredEntries]);

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(filteredEntries, breakdownType),
    [filteredEntries, breakdownType]
  );

  const totalBreakdownAmount = useMemo(
    () => categoryBreakdown.reduce((sum, item) => sum + item.amount, 0),
    [categoryBreakdown]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    monthFilter !== 'ALL' ||
    typeFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    selectedAccountFilter !== 'ALL';

  const resetAllFilters = () => {
    setSearchQuery('');
    setMonthFilter('ALL');
    setTypeFilter('ALL');
    setCategoryFilter('ALL');
    onSelectAccountFilter('ALL');
  };

  return (
    <section
      id="records"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden scroll-mt-20"
    >
      {/* Segmented View Tabs + Export CSV */}
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Ledger Views"
          className="inline-flex items-center p-1 bg-slate-100 rounded-xl self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'records'}
            onClick={() => setActiveTab('records')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'records'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Records · रिकॉर्ड्स ({filteredEntries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'person-ledger'}
            onClick={() => setActiveTab('person-ledger')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'person-ledger'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Person Ledger · व्यक्ति-वार
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'category-split'}
            onClick={() => setActiveTab('category-split')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'category-split'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Category Split · मद-वार
          </button>
        </div>

        <button
          type="button"
          onClick={() => exportEntriesToCsv(filteredEntries)}
          disabled={filteredEntries.length === 0}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Search & Filters Toolbar (Visible in Records & Category Split) */}
      {activeTab !== 'person-ledger' && (
        <div className="p-4 sm:px-5 bg-slate-50/70 border-b border-slate-200 space-y-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, description, or amount... (नाम, विवरण या रकम खोजें)"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          {/* 4 Filters Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <select
              aria-label="Filter by Month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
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
            </select>

            <select
              aria-label="Filter by Category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-h-[42px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="ALL">All Categories · सभी मद</option>
              {CATEGORIES.map((cat) => (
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
                const isConfirmingDelete = confirmDeleteId === entry.id;

                const accountDisplay =
                  entry.Type === 'Transfer'
                    ? `${entry.From_Account} → ${entry.To_Account}`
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
                              : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {isCashIn ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : isExpense ? (
                          <ArrowUpRight className="w-4 h-4" />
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
                                : 'Transfer (लेन-देन)'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {entry.Category} ({getCategoryHindi(entry.Category)})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700">
                            {accountDisplay}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.Payment_Mode}</span>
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
                              : 'text-blue-700'
                        }`}
                      >
                        {isCashIn ? '+' : isExpense ? '-' : ''}
                        {formatINR(entry.Amount)}
                      </span>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5">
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
                        <div className="flex items-center gap-1">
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
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
