import { useMemo, useState } from 'react';
import { Check, Copy, FileDown, HandCoins, X } from 'lucide-react';
import { LOAN_REPAID_CATEGORY, LOAN_TAKEN_CATEGORY } from '../data/constants';
import { FinanceEntry, UdharPartySummary } from '../types/finance';
import { formatDateDisplay, formatINR } from '../utils/finance';
import { exportPartyStatementPdf } from '../utils/pdfExport';

interface PartyStatementModalProps {
  partyName: string | null;
  partySummary: UdharPartySummary | null;
  entries: FinanceEntry[];
  onClose: () => void;
  onStartRepay: (party: string, remaining: number) => void;
}

export function PartyStatementModal({
  partyName,
  partySummary,
  entries,
  onClose,
  onStartRepay,
}: PartyStatementModalProps) {
  const [copied, setCopied] = useState(false);
  const [downloadedPdf, setDownloadedPdf] = useState(false);

  const partyRows = useMemo(() => {
    if (!partyName) return [];
    const matched = entries.filter((e) => {
      if (e.Type === 'Udhar' && (e.From_Account || '').trim() === partyName) {
        return true;
      }
      if (
        e.Type === 'Cash In' &&
        e.Category === LOAN_TAKEN_CATEGORY &&
        (e.From_Account || '').trim() === partyName
      ) {
        return true;
      }
      if (
        e.Type === 'Expense' &&
        e.Category === LOAN_REPAID_CATEGORY &&
        (e.To_Account || '').trim() === partyName
      ) {
        return true;
      }
      return false;
    });

    const chronological = [...matched].sort((a, b) => {
      if (a.Date !== b.Date) return a.Date.localeCompare(b.Date);
      return a.Created_At.localeCompare(b.Created_At);
    });

    let running = 0;
    return chronological.map((entry) => {
      const isRepay =
        entry.Type === 'Expense' && entry.Category === LOAN_REPAID_CATEGORY;
      const amt = Number(entry.Amount) || 0;
      running += isRepay ? -amt : amt;
      return {
        entry,
        isRepay,
        kindLabel:
          entry.Type === 'Udhar'
            ? 'Credit Bill · बाकी बिल'
            : isRepay
              ? 'Repaid · वापस दिया'
              : 'Cash Loan · नकद लिया',
        runningBalance: running,
      };
    });
  }, [entries, partyName]);

  if (!partyName || !partySummary) return null;

  const handleCopyStatement = async () => {
    const lines = [
      `*EVS PUBLIC SCHOOL — Udhar Statement*`,
      `Party: *${partyName}*`,
      `Taken/Bills: ${formatINR(partySummary.totalTaken)}`,
      `Repaid: ${formatINR(partySummary.totalRepaid)}`,
      `Remaining Pending: *${formatINR(partySummary.remaining)}*`,
      ``,
      `*Transactions:*`,
      ...partyRows.map((r) => {
        const sign = r.isRepay ? '-' : '+';
        const billTag = r.entry.Bill_No ? ` [Bill #${r.entry.Bill_No}]` : '';
        return `• ${formatDateDisplay(r.entry.Date)}: ${sign}${formatINR(r.entry.Amount)} (${r.kindLabel}) — ${r.entry.Description}${billTag} | Bal: ${formatINR(r.runningBalance)}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPdf = () => {
    try {
      exportPartyStatementPdf({
        partyName,
        partySummary,
        rows: partyRows,
      });
      setDownloadedPdf(true);
      setTimeout(() => setDownloadedPdf(false), 2000);
    } catch {
      setDownloadedPdf(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="party-statement-title"
    >
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <HandCoins className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="party-statement-title"
                className="text-base sm:text-lg font-bold text-slate-900 truncate"
              >
                {partyName} — Udhar Statement
              </h2>
              <p className="text-xs text-slate-500">
                कब लिया, कब चुकाया और अभी कितना बाकी है
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close statement"
            className="min-h-[40px] min-w-[40px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer no-print"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Summary Metrics */}
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-slate-500">Total Taken / Bills</p>
              <p className="mt-1 text-base font-bold font-mono-num text-slate-900">
                {formatINR(partySummary.totalTaken)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-slate-500">Total Repaid · चुकाया</p>
              <p className="mt-1 text-base font-bold font-mono-num text-emerald-700">
                {formatINR(partySummary.totalRepaid)}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3">
              <p className="text-amber-900">Pending · अभी बाकी</p>
              <p
                className={`mt-1 text-base font-bold font-mono-num ${
                  partySummary.remaining > 0 ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {partySummary.remaining > 0
                  ? formatINR(partySummary.remaining)
                  : '₹0 (Settled)'}
              </p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 no-print">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyStatement}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy WhatsApp Statement</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                {downloadedPdf ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>PDF Saved!</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Save PDF</span>
                  </>
                )}
              </button>
            </div>

            {partySummary.remaining > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartRepay(partyName, partySummary.remaining);
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                Pay / Return · भुगतान करें
              </button>
            )}
          </div>

          {/* Chronological Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse min-w-[520px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Details · विवरण</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Balance · बाकी</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {partyRows.map((row) => (
                  <tr key={row.entry.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-600 font-medium">
                      {formatDateDisplay(row.entry.Date)}
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-slate-900">
                        {row.entry.Description}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {row.kindLabel}
                        {row.entry.Sub_Category ? ` · ${row.entry.Sub_Category}` : ''}
                        {row.entry.Bill_No ? ` · Bill #${row.entry.Bill_No}` : ''}
                      </p>
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono-num font-bold whitespace-nowrap ${
                        row.isRepay ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {row.isRepay ? '-' : '+'}
                      {formatINR(row.entry.Amount)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num font-bold text-slate-900 whitespace-nowrap">
                      {formatINR(row.runningBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
