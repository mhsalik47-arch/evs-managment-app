import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  HandCoins,
  Landmark,
  PieChart,
  Plus,
  RefreshCw,
  Scale,
  Users,
  Wallet,
} from 'lucide-react';
import {
  AccountSummary,
  PartnerActionPrefill,
  PartnerShareItem,
  UdharSummary,
} from '../types/finance';
import { formatINR, getAccountHindi } from '../utils/finance';

interface SummaryDashboardProps {
  totalCashIn: number;
  totalExpense: number;
  netBalance: number;
  schoolCombinedBal: number;
  schoolCashBal: number;
  schoolOnlineBal: number;
  accounts: AccountSummary[];
  partnerTotalInvested: number;
  partnerShares: PartnerShareItem[];
  udharSummary: UdharSummary;
  onStartUdharRepay: (party: string, amount: number) => void;
  onOpenPartyStatement: (party: string) => void;
  onStartPartnerAction: (prefill: Omit<PartnerActionPrefill, 'nonce'>) => void;
  onDirectEqualizePartners: (
    topPartner: string,
    trailingPartner: string,
    halfAmount: number
  ) => void;
  selectedAccountFilter: string;
  onSelectAccountFilter: (accountName: string) => void;
  hasWebhook: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  onTwoWaySync: () => void;
}

export function SummaryDashboard({
  totalCashIn,
  totalExpense,
  netBalance,
  schoolCombinedBal,
  schoolCashBal,
  schoolOnlineBal,
  accounts,
  partnerTotalInvested,
  partnerShares,
  udharSummary,
  onStartUdharRepay,
  onOpenPartyStatement,
  onStartPartnerAction,
  onDirectEqualizePartners,
  selectedAccountFilter,
  onSelectAccountFilter,
  hasWebhook,
  isSyncing,
  lastSyncedAt,
  onTwoWaySync,
}: SummaryDashboardProps) {
  const [confirmEqualize, setConfirmEqualize] = useState(false);
  const personAccounts = accounts.filter(
    (a) => a.name !== 'School Cash' && a.name !== 'Online / Bank'
  );

  const isSchoolFilter =
    selectedAccountFilter === 'School Cash' ||
    selectedAccountFilter === 'Online / Bank' ||
    selectedAccountFilter === 'SCHOOL_COMBINED';

  return (
    <section id="summary" className="space-y-5 scroll-mt-20">
      {/* Page Title & Bilingual Subheading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-balance">
            School Finance & Cash Ledger
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            EVS पब्लिक स्कूल — आय, खर्च व व्यक्ति-वार नकद हिसाब
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          {selectedAccountFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => onSelectAccountFilter('ALL')}
              className="text-xs font-medium text-emerald-800 hover:text-emerald-950 underline underline-offset-4 py-1.5 cursor-pointer"
            >
              Showing: {selectedAccountFilter === 'SCHOOL_COMBINED' ? 'School Cash / Online' : selectedAccountFilter} · Show All
            </button>
          )}

          {hasWebhook && (
            <button
              type="button"
              onClick={onTwoWaySync}
              disabled={isSyncing}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-700 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>
                {isSyncing
                  ? 'Syncing Sheet...'
                  : lastSyncedAt
                    ? `2-Way Sync · ${new Date(lastSyncedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
                    : '2-Way Sync · सिंक करें'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Top 3 Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {/* Total Cash In */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              Total Cash In · कुल आमद
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 font-mono-num tracking-tight truncate">
              {formatINR(totalCashIn)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {udharSummary.totalCashLoansTaken > 0
                ? `Income: ${formatINR(totalCashIn - udharSummary.totalCashLoansTaken)} + Loan: ${formatINR(udharSummary.totalCashLoansTaken)}`
                : 'All income & funds received'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        {/* Total Expense */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              Total Expense · कुल खर्च
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-rose-700 font-mono-num tracking-tight truncate">
              {formatINR(totalExpense)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {udharSummary.totalCreditBills > 0
                ? `Paid out · Udhar Bills: ${formatINR(udharSummary.totalCreditBills)}`
                : 'All school & site expenses'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        {/* Net School Balance */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              Net Balance · कुल शेष
            </p>
            <p
              className={`mt-1.5 text-2xl sm:text-3xl font-bold font-mono-num tracking-tight truncate ${
                netBalance >= 0 ? 'text-slate-900' : 'text-rose-700'
              }`}
            >
              {formatINR(netBalance)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Combined cash held across all accounts
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Live Person / Account Balances */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <span>Live Account & Person Balances · किसके पास कितना पैसा है</span>
          </h2>
          <span className="hidden sm:inline text-xs text-slate-500">
            Tap any card to filter records
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {/* School Cash / Online Combined Card */}
          <div
            className={`bg-white rounded-xl border transition-colors p-4 ${
              isSchoolFilter
                ? 'border-emerald-700 ring-1 ring-emerald-700'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <button
              type="button"
              onClick={() =>
                onSelectAccountFilter(
                  selectedAccountFilter === 'SCHOOL_COMBINED' ? 'ALL' : 'SCHOOL_COMBINED'
                )
              }
              className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 rounded-lg"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    School Cash / Online
                  </p>
                  <p className="text-xs text-slate-500">स्कूल नकद व बैंक खाता</p>
                </div>
                <Landmark className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
              <p
                className={`mt-2.5 text-xl sm:text-2xl font-bold font-mono-num ${
                  schoolCombinedBal >= 0 ? 'text-slate-900' : 'text-rose-700'
                }`}
              >
                {formatINR(schoolCombinedBal)}
              </p>
            </button>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  onSelectAccountFilter(
                    selectedAccountFilter === 'School Cash' ? 'ALL' : 'School Cash'
                  )
                }
                className={`py-1 px-1.5 rounded transition-colors cursor-pointer ${
                  selectedAccountFilter === 'School Cash'
                    ? 'bg-slate-900 text-white font-medium'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Cash: <span className="font-mono-num font-semibold">{formatINR(schoolCashBal)}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onSelectAccountFilter(
                    selectedAccountFilter === 'Online / Bank' ? 'ALL' : 'Online / Bank'
                  )
                }
                className={`py-1 px-1.5 rounded transition-colors cursor-pointer ${
                  selectedAccountFilter === 'Online / Bank'
                    ? 'bg-slate-900 text-white font-medium'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Online: <span className="font-mono-num font-semibold">{formatINR(schoolOnlineBal)}</span>
              </button>
            </div>
          </div>

          {/* Person Accounts: Salik, Mujahir Sir, + Custom */}
          {personAccounts.map((acc) => {
            const isSelected = selectedAccountFilter === acc.name;
            const totalReceived = acc.totalIn + acc.transferIn;
            const totalSpent = acc.totalOut + acc.transferOut;

            return (
              <button
                key={acc.name}
                type="button"
                onClick={() => onSelectAccountFilter(isSelected ? 'ALL' : acc.name)}
                className={`bg-white rounded-xl border transition-colors p-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                  isSelected
                    ? 'border-emerald-700 ring-1 ring-emerald-700'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {acc.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {getAccountHindi(acc.name)}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 font-mono-num shrink-0">
                    {acc.entryCount} entries
                  </span>
                </div>

                <p
                  className={`mt-2.5 text-xl sm:text-2xl font-bold font-mono-num ${
                    acc.balance >= 0 ? 'text-slate-900' : 'text-rose-700'
                  }`}
                >
                  {formatINR(acc.balance)}
                </p>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    In: <span className="font-mono-num text-emerald-700 font-medium">{formatINR(totalReceived)}</span>
                  </span>
                  <span>
                    Out: <span className="font-mono-num text-rose-700 font-medium">{formatINR(totalSpent)}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Partner Investment Contribution (%) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-emerald-700" />
              <span>Partner Investment Share · किस पार्टनर ने कितना पैसा लगाया (%)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Total Partner Capital · कुल पार्टनर निवेश:{' '}
              <strong className="font-mono-num text-slate-900">
                {formatINR(partnerTotalInvested)}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            <button
              type="button"
              onClick={() =>
                onStartPartnerAction({
                  mode: 'invest',
                  partner: partnerShares[1]?.partner || partnerShares[0]?.partner || 'Salik',
                  amount: 0,
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Investment</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onStartPartnerAction({
                  mode: 'withdraw',
                  partner: partnerShares[0]?.partner || 'Salik',
                  amount: 0,
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
            >
              <span>Partner Withdrawal · निकासी</span>
            </button>
          </div>
        </div>

        {partnerTotalInvested === 0 &&
        partnerShares.every((p) => p.grossInvested === 0 && p.withdrawnAmount === 0) ? (
          <div className="py-4 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
            No partner investment entries yet. Choose <strong>Cash In → Partner Investment</strong> in Quick Entry to track each partner&apos;s % share.
          </div>
        ) : (
          <div className="space-y-3">
            {partnerShares.length >= 2 && partnerShares[0].diffAmount > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-3 text-xs sm:text-sm text-slate-800 space-y-2.5">
                <p className="leading-relaxed">
                  <strong className="text-slate-900">{partnerShares[0].partner}</strong> ने{' '}
                  <strong className="text-slate-900">{partnerShares[0].comparedTo}</strong> से{' '}
                  <strong className="font-mono-num text-emerald-800">
                    {formatINR(partnerShares[0].diffAmount)} ({partnerShares[0].diffPercentage}% शेयर)
                  </strong>{' '}
                  ज़्यादा लगा रखे हैं · स्कूल में बराबर करने के लिए{' '}
                  <strong className="font-mono-num text-rose-700">
                    {formatINR(partnerShares[0].diffAmount)}
                  </strong>{' '}
                  लगाएं या आपस में सीधे बराबर करने के लिए{' '}
                  <strong className="text-slate-900">{partnerShares[0].comparedTo}</strong> को{' '}
                  <strong className="text-slate-900">{partnerShares[0].partner}</strong> को{' '}
                  <strong className="font-mono-num text-emerald-800">
                    {formatINR(Math.round(partnerShares[0].diffAmount / 2))}
                  </strong>{' '}
                  देने होंगे।
                </p>

                <div className="flex flex-wrap items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={() =>
                      onStartPartnerAction({
                        mode: 'invest',
                        partner: partnerShares[0].comparedTo,
                        amount: Math.round(partnerShares[0].diffAmount),
                      })
                    }
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      Deposit {formatINR(partnerShares[0].diffAmount)} ({partnerShares[0].comparedTo})
                    </span>
                  </button>

                  {confirmEqualize ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDirectEqualizePartners(
                            partnerShares[0].partner,
                            partnerShares[0].comparedTo,
                            Math.round(partnerShares[0].diffAmount / 2)
                          );
                          setConfirmEqualize(false);
                        }}
                        className="min-h-[34px] px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                      >
                        Confirm 50-50 Settle ({formatINR(Math.round(partnerShares[0].diffAmount / 2))})
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmEqualize(false)}
                        className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmEqualize(true)}
                      className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg border border-amber-400 bg-white hover:bg-amber-100/70 text-amber-950 text-xs font-semibold cursor-pointer"
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>
                        50-50 Direct Settle ({formatINR(Math.round(partnerShares[0].diffAmount / 2))})
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {partnerShares.map((item) => {
                const isSelected = selectedAccountFilter === item.partner;
                const diffAmt = Math.round(item.diffAmount);

                return (
                  <button
                    key={item.partner}
                    type="button"
                    onClick={() =>
                      onSelectAccountFilter(isSelected ? 'ALL' : item.partner)
                    }
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/40 border-emerald-700 ring-1 ring-emerald-700'
                        : 'bg-slate-50/60 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {item.partner}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {getAccountHindi(item.partner)} · {item.entryCount} {item.entryCount === 1 ? 'entry' : 'entries'}
                        </p>
                      </div>
                      <span className="text-lg font-bold font-mono-num text-emerald-800 shrink-0">
                        {item.percentage}%
                      </span>
                    </div>

                    <div className="mt-2.5 h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-700 rounded-full transition-all"
                        style={{
                          width: `${item.investedAmount > 0 ? Math.max(item.percentage, 3) : 0}%`,
                        }}
                      />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono-num font-bold text-slate-900">
                        {formatINR(item.investedAmount)}
                      </span>
                      {partnerShares.length > 1 && (
                        <span
                          className={`font-mono-num text-[11px] font-semibold ${
                            diffAmt > 0
                              ? 'text-emerald-700'
                              : diffAmt < 0
                                ? 'text-rose-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {diffAmt > 0
                            ? `+${formatINR(diffAmt)} (+${item.diffPercentage}% ज़्यादा)`
                            : diffAmt < 0
                              ? `${formatINR(diffAmt)} (${item.diffPercentage}% कम)`
                              : 'Equal · बराबर'}
                        </span>
                      )}
                    </div>

                    {item.withdrawnAmount > 0 && (
                      <p className="mt-1 text-[11px] text-slate-500 font-mono-num">
                        In: {formatINR(item.grossInvested)} − Out: {formatINR(item.withdrawnAmount)}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Loan & Udhar Tracker (Cash Loans + Credit Bills) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <HandCoins className="w-4 h-4 text-amber-600" />
              <span>Loan &amp; Udhar Tracker · उधार व बकाया बिल</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pending Udhar Remaining · कुल उधार बाकी:{' '}
              <strong
                className={`font-mono-num ${
                  udharSummary.totalRemaining > 0 ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {formatINR(udharSummary.totalRemaining)}
              </strong>
            </p>
          </div>

          <a
            href="#quick-entry"
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-950 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Loan / Udhar</span>
          </a>
        </div>

        {udharSummary.parties.length === 0 ? (
          <div className="py-4 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
            No Loan or Udhar entries yet. Choose <strong>Udhar / Loan (उधार / लोन)</strong> in Quick Entry to track cash loans or unpaid shop/mistri credit bills.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                <p className="text-slate-500">Cash Loans · नकद लोन</p>
                <p className="mt-0.5 font-mono-num font-bold text-slate-900">
                  {formatINR(udharSummary.totalCashLoansTaken)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                <p className="text-slate-500">Credit Bills · बाकी बिल</p>
                <p className="mt-0.5 font-mono-num font-bold text-slate-900">
                  {formatINR(udharSummary.totalCreditBills)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                <p className="text-slate-500">Repaid · वापस चुकाया</p>
                <p className="mt-0.5 font-mono-num font-bold text-emerald-700">
                  {formatINR(udharSummary.totalRepaid)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {udharSummary.parties.map((p) => {
                const kindLabel =
                  p.kind === 'credit'
                    ? 'Credit Bill · बकाया बिल'
                    : p.kind === 'mixed'
                      ? 'Loan + Credit Bill'
                      : 'Cash Loan · नकद उधार';

                return (
                  <div
                    key={p.party}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {p.party}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {kindLabel} · {p.entryCount} {p.entryCount === 1 ? 'entry' : 'entries'}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-bold font-mono-num shrink-0 ${
                          p.remaining > 0 ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {p.remaining > 0
                          ? `${formatINR(p.remaining)} बाकी`
                          : 'Settled · चुकता'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs text-slate-600 pt-2 border-t border-slate-200/70">
                      <span>
                        Taken: <strong className="font-mono-num text-slate-900">{formatINR(p.totalTaken)}</strong>
                      </span>
                      <span>
                        Paid: <strong className="font-mono-num text-emerald-700">{formatINR(p.totalRepaid)}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 no-print">
                      <button
                        type="button"
                        onClick={() => onOpenPartyStatement(p.party)}
                        className="inline-flex items-center justify-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Statement</span>
                      </button>
                      {p.remaining > 0 && (
                        <button
                          type="button"
                          onClick={() => onStartUdharRepay(p.party, p.remaining)}
                          className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Pay / Return · वापस करें
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
