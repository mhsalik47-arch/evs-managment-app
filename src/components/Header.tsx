import { Sheet } from 'lucide-react';

interface HeaderProps {
  onOpenSheetsModal: () => void;
  hasWebhook: boolean;
}

export function Header({ onOpenSheetsModal, hasWebhook }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <a
          href="#summary"
          className="flex items-center gap-2.5 text-slate-900 font-bold text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 rounded-md"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="8" fill="#0F5132" />
            <path
              d="M16 6L7 10.5V16.5C7 21.8 10.8 26.6 16 28C21.2 26.6 25 21.8 25 16.5V10.5L16 6Z"
              stroke="#FFFFFF"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              d="M12.5 14.5H19.5M12.5 18H18M14 14.5C15.5 14.5 16.5 15.5 16.5 16.8C16.5 18.1 15.3 19 13.5 19L17.5 22.5"
              stroke="#A7F3D0"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>EVS PUBLIC SCHOOL</span>
        </a>

        {/* Zone 2: Clean Single-line Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#summary"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Summary
          </a>
          <a
            href="#quick-entry"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Quick Entry
          </a>
          <a
            href="#records"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Records
          </a>
          <a
            href="#breakdown"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Breakdown
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSheetsModal}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 sm:px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <Sheet className="w-4 h-4 shrink-0" />
            <span>{hasWebhook ? 'Sheets Connected' : 'Google Sheets'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
