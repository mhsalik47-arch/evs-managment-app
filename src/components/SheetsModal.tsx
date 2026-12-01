import React, { useState } from 'react';
import { Check, Copy, RefreshCw, Trash2, X } from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_TEMPLATE } from '../data/constants';
import { FinanceEntry, SheetSettings } from '../types/finance';
import { isValidHttpsUrl, syncToGoogleSheet } from '../utils/finance';

interface SheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SheetSettings;
  onSaveSettings: (next: SheetSettings) => void;
  entries: FinanceEntry[];
  onMarkAllSynced: () => void;
  onLoadSampleData: () => void;
  onClearAllData: () => void;
}

export function SheetsModal({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  entries,
  onMarkAllSynced,
  onLoadSampleData,
  onClearAllData,
}: SheetsModalProps) {
  const [url, setUrl] = useState(settings.webhookUrl);
  const [autoSync, setAutoSync] = useState(settings.autoSync);
  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (trimmed && !isValidHttpsUrl(trimmed)) {
      setStatusMessage({
        type: 'error',
        text: 'Webhook URL must start with https:// (Google Apps Script Web App URL).',
      });
      return;
    }
    onSaveSettings({
      ...settings,
      webhookUrl: trimmed,
      autoSync,
    });
    setStatusMessage({
      type: 'success',
      text: trimmed
        ? 'Google Sheets Webhook URL saved! अब नई एंट्री शीट में सिंक होगी।'
        : 'Webhook URL cleared. App will save entries locally.',
    });
  };

  const handleSyncAll = async () => {
    const trimmed = url.trim();
    if (!isValidHttpsUrl(trimmed)) {
      setStatusMessage({
        type: 'error',
        text: 'Enter and save a valid https:// Google Apps Script Web App URL first.',
      });
      return;
    }
    if (entries.length === 0) {
      setStatusMessage({
        type: 'error',
        text: 'No entries to sync yet.',
      });
      return;
    }

    setSyncing(true);
    setStatusMessage(null);
    const result = await syncToGoogleSheet(trimmed, entries);
    setSyncing(false);

    if (result.ok) {
      onMarkAllSynced();
      onSaveSettings({
        webhookUrl: trimmed,
        autoSync,
        lastSyncedAt: new Date().toISOString(),
      });
      setStatusMessage({
        type: 'success',
        text: `Sent ${entries.length} entries to your Google Sheet! Check your sheet tab.`,
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: result.error || 'Sync failed.',
      });
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheets-modal-title"
    >
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 id="sheets-modal-title" className="text-lg font-bold text-slate-900">
              Google Sheets Sync & Data Settings
            </h2>
            <p className="text-xs text-slate-500">
              गूगल शीट कनेक्शन व लोकल डेटा सेटिंग्स
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {statusMessage && (
            <div
              className={`px-4 py-3 rounded-xl border text-sm font-medium ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Webhook Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label
                htmlFor="webhook-url"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Google Apps Script Web App URL (गूगल शीट वेबहुक लिंक)
              </label>
              <input
                id="webhook-url"
                type="url"
                placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <label className="flex items-center gap-3 cursor-pointer select-none py-1">
              <input
                type="checkbox"
                checked={autoSync}
                onChange={(e) => setAutoSync(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
              />
              <span className="text-sm text-slate-700">
                Auto-sync every new entry to Google Sheet (हर नई एंट्री अपने-आप शीट में भेजें)
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Save Webhook URL
              </button>
              <button
                type="button"
                onClick={handleSyncAll}
                disabled={syncing}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                <span>
                  {syncing ? 'Syncing...' : `Sync All (${entries.length}) Entries`}
                </span>
              </button>
            </div>
          </form>

          {/* Column Schema + Ready-to-Paste Apps Script */}
          <div className="border-t border-slate-200 pt-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Auto-Creating Google Apps Script · अपने-आप शीट बनाने वाली स्क्रिप्ट
                </h3>
                <p className="text-xs text-slate-500">
                  Automatically creates 4 sheets: Transactions, Account_Summary, Category_Summary &amp; Monthly_Summary
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer shrink-0"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Script</span>
                  </>
                )}
              </button>
            </div>

            <ol className="text-xs text-slate-600 space-y-1 list-decimal list-inside">
              <li>Create a blank Google Sheet → Extensions → Apps Script (कोई भी टैब या हेडिंग खुद बनाने की ज़रूरत नहीं).</li>
              <li>Paste the code below, click Deploy → New deployment → Web app.</li>
              <li>Set Access to &quot;Anyone&quot;, deploy, paste the Web App URL above, and click Sync — सारी Sheets अपने-आप बन जाएंगी!</li>
            </ol>

            <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 text-xs overflow-x-auto font-mono-num leading-relaxed max-h-64">
              <code>{GOOGLE_APPS_SCRIPT_TEMPLATE}</code>
            </pre>
          </div>

          {/* Local Sample / Reset Data Controls */}
          <div className="border-t border-slate-200 pt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onLoadSampleData();
                setStatusMessage({
                  type: 'success',
                  text: 'Sample EVS Public School entries restored.',
                });
              }}
              className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Load Sample Data
            </button>

            {confirmClear ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-700 font-medium">
                  Clear all local entries?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmClear(false);
                    setStatusMessage({
                      type: 'success',
                      text: 'All local entries cleared. Ready for fresh school entries.',
                    });
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 cursor-pointer"
                >
                  Yes, Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-800 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All Entries</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
