import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'banner' | 'compact';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'banner' ? (
        <div className="bg-emerald-950 text-white rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-800 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-emerald-100" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight">
                Install EVS Ledger on your Phone · फोन में ऐप इंस्टॉल करें
              </p>
              <p className="text-xs text-emerald-200 mt-0.5">
                Works offline & opens directly from your home screen like a mobile app
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClick}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-white text-emerald-950 hover:bg-emerald-50 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isInstallable ? 'Install App' : 'Download / Install'}</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg border border-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Install App</span>
          <span className="sm:hidden">App</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="text-base font-bold text-slate-900"
                >
                  Install App on Phone · फोन में डाउनलोड करें
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  EVS Public School Finance Ledger (PWA)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="min-h-[38px] min-w-[38px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-slate-700 space-y-2 list-decimal list-inside bg-slate-50 border border-slate-200 rounded-xl p-4">
                <li>
                  Safari ब्राउज़र में नीचे <strong>Share</strong> बटन (बॉक्स से ऊपर तीर) दबाएं।
                </li>
                <li>
                  नीचे स्क्रॉल करें और <strong>Add to Home Screen</strong> पर टैप करें।
                </li>
                <li>
                  ऊपर दाईं तरफ <strong>Add</strong> दबाएं — ऐप होम स्क्रीन पर आ जाएगा।
                </li>
              </ol>
            ) : (
              <ol className="text-sm text-slate-700 space-y-2 list-decimal list-inside bg-slate-50 border border-slate-200 rounded-xl p-4">
                <li>
                  अगर आप इसे प्रीव्यू के अंदर देख रहे हैं, तो पहले ऐप का लिंक सीधे{' '}
                  <strong>Chrome</strong> ब्राउज़र में खोलें।
                </li>
                <li>
                  Chrome में ऊपर दाईं तरफ <strong>⋮ (Menu)</strong> दबाएं।
                </li>
                <li>
                  <strong>Install App</strong> या <strong>Add to Home screen</strong> चुनें — ऐप फोन में डाउनलोड हो जाएगा।
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
            >
              Got it · ठीक है
            </button>
          </div>
        </div>
      )}
    </>
  );
}
