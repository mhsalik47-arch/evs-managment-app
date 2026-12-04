import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  Check,
  Copy,
  Download,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_TEMPLATE } from '../data/constants';
import { FinanceEntry, FullAppBackup, SheetSettings } from '../types/finance';
import { getTodayISO, isValidHttpsUrl } from '../utils/finance';

interface SheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SheetSettings;
  onSaveSettings: (next: SheetSettings) => void;
  entries: FinanceEntry[];
  isSyncing: boolean;
  onTwoWaySync: (overrideUrl?: string) => Promise<{ ok: boolean; count?: number; error?: string }>;
  onPullOnly: (overrideUrl?: string) => Promise<{ ok: boolean; count?: number; error?: string }>;
  onBuildBackupPayload: () => FullAppBackup;
  onRestoreBackup: (backup: FullAppBackup) => void;
  onLoadSampleData: () => void;
  onClearAllData: () => void;
}

export function SheetsModal({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  entries,
  isSyncing,
  onTwoWaySync,
  onPullOnly,
  onBuildBackupPayload,
  onRestoreBackup,
  onLoadSampleData,
  onClearAllData,
}: SheetsModalProps) {
  const [url, setUrl] = useState(settings.webhookUrl);
  const [autoSync, setAutoSync] = useState(settings.autoSync);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setUrl(settings.webhookUrl);
      setAutoSync(settings.autoSync);
    }
  }, [isOpen, settings]);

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
        ? 'Google Sheets Webhook URL saved! अब App और Sheet दोनों तरफ सिंक होगा।'
        : 'Webhook URL cleared. App will save entries locally.',
    });
  };

  const handleRunTwoWaySync = async () => {
    const trimmed = url.trim();
    if (!isValidHttpsUrl(trimmed)) {
      setStatusMessage({
        type: 'error',
        text: 'Enter a valid https:// Google Apps Script Web App URL first.',
      });
      return;
    }

    onSaveSettings({
      ...settings,
      webhookUrl: trimmed,
      autoSync,
    });

    setStatusMessage(null);
    const result = await onTwoWaySync(trimmed);

    if (result.ok) {
      setStatusMessage({
        type: 'success',
        text: `2-Way Sync complete! ${result.count ?? entries.length} entries synced between App and Google Sheet.`,
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: result.error || '2-Way Sync failed.',
      });
    }
  };

  const handleRunPullOnly = async () => {
    const trimmed = url.trim();
    if (!isValidHttpsUrl(trimmed)) {
      setStatusMessage({
        type: 'error',
        text: 'Enter a valid https:// Google Apps Script Web App URL first.',
      });
      return;
    }

    onSaveSettings({
      ...settings,
      webhookUrl: trimmed,
      autoSync,
    });

    setStatusMessage(null);
    const result = await onPullOnly(trimmed);

    if (result.ok) {
      setStatusMessage({
        type: 'success',
        text: `Pulled ${result.count ?? 0} latest rows from Google Sheet into the App!`,
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: result.error || 'Pull failed.',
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

  const handleDownloadBackup = () => {
    const payload = onBuildBackupPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', `EVS_Public_School_Backup_${getTodayISO()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
    setStatusMessage({
      type: 'success',
      text: `Full backup downloaded (${payload.entries.length} entries + categories + accounts)!`,
    });
  };

  const handleRestoreFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as FullAppBackup;
      if (!parsed || !Array.isArray(parsed.entries)) {
        setStatusMessage({
          type: 'error',
          text: 'Invalid backup file. Please select an EVS Public School .json backup.',
        });
        return;
      }
      onRestoreBackup(parsed);
      setStatusMessage({
        type: 'success',
        text: `Backup restored successfully (${parsed.entries.length} entries)!`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Unable to read backup file. Make sure it is a valid .json file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheets-modal-title"
    >
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 id="sheets-modal-title" className="text-lg font-bold text-slate-900">
              Google Sheets 2-Way Sync & Settings
            </h2>
            <p className="text-xs text-slate-500">
              App ⇄ Google Sheet दोनों तरफ रियल-टाइम सिंक व सेटिंग्स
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
                Auto 2-Way Sync (App में बदलाव शीट में और शीट के बदलाव App में अपने-आप आएं)
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Save URL
              </button>
              <button
                type="button"
                onClick={handleRunTwoWaySync}
                disabled={isSyncing}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>
                  {isSyncing ? 'Syncing...' : '2-Way Sync (App ⇄ Sheet)'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleRunPullOnly}
                disabled={isSyncing}
                className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
              >
                <ArrowDownToLine className="w-4 h-4" />
                <span>Pull from Sheet</span>
              </button>
            </div>
          </form>

          {/* Column Schema + Ready-to-Paste Apps Script */}
          <div className="border-t border-slate-200 pt-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  2-Way Sync Google Apps Script · दोनों तरफ सिंक वाली स्क्रिप्ट
                </h3>
                <p className="text-xs text-slate-500">
                  Auto-creates Transactions (with Sub_Category right next to Category in Column D &amp; Bill_No), Account_Summary, Partner_Investment (with Withdrawals &amp; 50-50 Equalizer), Loan_Udhar_Summary, Category_Summary, SubCategory_Summary, Monthly_Summary &amp; School_Heads_Summary + 2-way sync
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
              <li>Google Sheet खोलें → Extensions → Apps Script में नीचे दिया कोड पेस्ट करें।</li>
              <li>Deploy → Manage deployments → Edit (पेंसिल आइकन) → Version: <strong>New version</strong> चुनकर Deploy करें (ताकि नया <code>Sub_Category</code> कॉलम D सक्रिय हो जाए)।</li>
              <li>अब <strong>2-Way Sync</strong> दबाते ही शीट में <code>Category</code> और <code>Description</code> के बीच <code>Sub_Category</code> अपने-आप सेट हो जाएगा और दोनों तरफ सिंक चलेगा।</li>
            </ol>

            <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 text-xs overflow-x-auto font-mono-num leading-relaxed max-h-64">
              <code>{GOOGLE_APPS_SCRIPT_TEMPLATE}</code>
            </pre>
          </div>

          {/* Full JSON Backup & Restore */}
          <div className="border-t border-slate-200 pt-5 space-y-2.5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Full App Backup &amp; Restore · पूरा डेटा बैकअप (.json)
              </h3>
              <p className="text-xs text-slate-500">
                Save or restore all entries, custom categories, sub-categories &amp; person accounts offline.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Backup (.json)</span>
              </button>
              <input
                ref={restoreInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleRestoreFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => restoreInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Restore Backup (.json)</span>
              </button>
            </div>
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
