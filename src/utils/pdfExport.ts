import { jsPDF } from 'jspdf';
import {
  CategoryOption,
  FinanceEntry,
  UdharPartySummary,
} from '../types/finance';
import {
  calculateCategoryBreakdown,
  calculateFinancialSummary,
  calculatePartnerShares,
  formatDateDisplay,
  formatINR,
  getCategoryHindi,
  getTodayISO,
} from './finance';

const PAGE_W = 1240;
const PAGE_H = 1754;
const MARGIN = 60;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BOTTOM_LIMIT = PAGE_H - 90;

const SANS_FONT = '"Plus Jakarta Sans", "Noto Sans Devanagari", system-ui, sans-serif';
const MONO_FONT = '"JetBrains Mono", ui-monospace, monospace';

function createPageCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  return { canvas, ctx };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  const clean = String(text ?? '');
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let out = clean;
  while (out.length > 0 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out ? `${out}…` : '';
}

function saveCanvasesAsPdf(canvases: HTMLCanvasElement[], filename: string): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  canvases.forEach((canvas, idx) => {
    if (idx > 0) doc.addPage();
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    doc.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  });

  doc.save(filename);
}

function stampFooters(canvases: HTMLCanvasElement[], label: string): void {
  const total = canvases.length;
  canvases.forEach((canvas, idx) => {
    const ctx = canvas.getContext('2d')!;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN, PAGE_H - 64);
    ctx.lineTo(PAGE_W - MARGIN, PAGE_H - 64);
    ctx.stroke();

    ctx.font = `500 16px ${SANS_FONT}`;
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'left';
    ctx.fillText(label, MARGIN, PAGE_H - 36);

    ctx.textAlign = 'right';
    ctx.fillText(`Page ${idx + 1} of ${total}`, PAGE_W - MARGIN, PAGE_H - 36);
    ctx.textAlign = 'left';
  });
}

export function exportLedgerPdf(params: {
  periodLabel: string;
  selectedAccountFilter: string;
  entries: FinanceEntry[];
  allEntries: FinanceEntry[];
  accounts: string[];
  customCategories: CategoryOption[];
}): void {
  const {
    periodLabel,
    selectedAccountFilter,
    entries,
    allEntries,
    accounts,
    customCategories,
  } = params;

  const periodSummary = calculateFinancialSummary(entries, accounts);
  const overallPartner = calculatePartnerShares(allEntries, accounts);
  const expenseSplit = calculateCategoryBreakdown(
    entries,
    'Expense',
    customCategories
  ).slice(0, 6);

  const canvases: HTMLCanvasElement[] = [];
  let page = createPageCanvas();
  canvases.push(page.canvas);
  let ctx = page.ctx;
  let y = MARGIN;

  // Header Banner
  drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 108, 12, '#0F5132');
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 30px ${SANS_FONT}`;
  ctx.fillText('EVS PUBLIC SCHOOL — Financial Report', MARGIN + 26, y + 46);

  ctx.fillStyle = '#D1FAE5';
  ctx.font = `500 18px ${SANS_FONT}`;
  const filterInfo =
    selectedAccountFilter === 'ALL'
      ? 'All Accounts'
      : selectedAccountFilter === 'SCHOOL_COMBINED'
        ? 'School Cash / Online'
        : selectedAccountFilter;
  ctx.fillText(
    truncateText(
      ctx,
      `Period: ${periodLabel}  ·  Account: ${filterInfo}  ·  ${entries.length} Entries`,
      CONTENT_W - 260
    ),
    MARGIN + 26,
    y + 82
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ECFDF5';
  ctx.font = `600 17px ${SANS_FONT}`;
  ctx.fillText(`Date: ${formatDateDisplay(getTodayISO())}`, PAGE_W - MARGIN - 26, y + 46);
  ctx.textAlign = 'left';

  y += 128;

  // 3 Summary KPI Boxes
  const cardGap = 18;
  const cardW = (CONTENT_W - cardGap * 2) / 3;
  const kpis = [
    {
      label: 'Total Cash In · कुल आमद',
      val: formatINR(periodSummary.totalCashIn),
      color: '#047857',
      bg: '#ECFDF5',
      border: '#A7F3D0',
    },
    {
      label: 'Total Expense · कुल खर्च',
      val: formatINR(periodSummary.totalExpense),
      color: '#BE123C',
      bg: '#FFF1F2',
      border: '#FECDD3',
    },
    {
      label: 'Net Balance · कुल शेष',
      val: formatINR(periodSummary.netBalance),
      color: periodSummary.netBalance >= 0 ? '#0F172A' : '#BE123C',
      bg: '#F8FAFC',
      border: '#CBD5E1',
    },
  ];

  kpis.forEach((k, idx) => {
    const cx = MARGIN + idx * (cardW + cardGap);
    drawRoundedRect(ctx, cx, y, cardW, 92, 10, k.bg, k.border);
    ctx.fillStyle = '#475569';
    ctx.font = `600 16px ${SANS_FONT}`;
    ctx.fillText(k.label, cx + 18, y + 32);

    ctx.fillStyle = k.color;
    ctx.font = `700 28px ${MONO_FONT}`;
    ctx.fillText(k.val, cx + 18, y + 72);
  });
  y += 112;

  // Partner Net Capital Strip (if available)
  if (overallPartner.partners.length > 0 && overallPartner.totalInvested > 0) {
    drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 66, 10, '#F8FAFC', '#E2E8F0');
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 16px ${SANS_FONT}`;
    ctx.fillText(
      `Partner Capital (${formatINR(overallPartner.totalInvested)}):`,
      MARGIN + 18,
      y + 27
    );

    const partnerText = overallPartner.partners
      .map((p) => {
        const eq =
          p.equalizeDirectAmount > 0
            ? ` (50-50 Settle: ${formatINR(p.equalizeDirectAmount)})`
            : '';
        return `${p.partner}: ${formatINR(p.investedAmount)} (${p.percentage}%)${eq}`;
      })
      .join('   |   ');

    ctx.fillStyle = '#334155';
    ctx.font = `500 16px ${SANS_FONT}`;
    ctx.fillText(truncateText(ctx, partnerText, CONTENT_W - 36), MARGIN + 18, y + 52);
    y += 84;
  }

  // Table Columns: Date (135) | Type & Category (290) | Description & Bill (365) | Account (185) | Amount (145)
  const cols = [
    { x: MARGIN + 12, w: 120, label: 'Date', align: 'left' as const },
    { x: MARGIN + 142, w: 280, label: 'Type / Category', align: 'left' as const },
    { x: MARGIN + 432, w: 350, label: 'Description & Bill #', align: 'left' as const },
    { x: MARGIN + 792, w: 175, label: 'Account / Party', align: 'left' as const },
    { x: MARGIN + CONTENT_W - 14, w: 140, label: 'Amount', align: 'right' as const },
  ];

  const drawTableHeader = () => {
    drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 42, 8, '#0F172A');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 16px ${SANS_FONT}`;
    cols.forEach((c) => {
      ctx.textAlign = c.align;
      ctx.fillText(c.label, c.x, y + 27);
    });
    ctx.textAlign = 'left';
    y += 48;
  };

  const startNewPage = (withTableHeader: boolean) => {
    page = createPageCanvas();
    canvases.push(page.canvas);
    ctx = page.ctx;
    y = MARGIN;
    ctx.fillStyle = '#0F5132';
    ctx.font = `700 20px ${SANS_FONT}`;
    ctx.fillText('EVS PUBLIC SCHOOL — Financial Report (cont.)', MARGIN, y + 22);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748B';
    ctx.font = `500 16px ${SANS_FONT}`;
    ctx.fillText(periodLabel, PAGE_W - MARGIN, y + 22);
    ctx.textAlign = 'left';
    y += 42;
    if (withTableHeader) drawTableHeader();
  };

  drawTableHeader();

  entries.forEach((entry, idx) => {
    const rowH = 56;
    if (y + rowH > BOTTOM_LIMIT) {
      startNewPage(true);
    }

    if (idx % 2 === 1) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(MARGIN, y, CONTENT_W, rowH);
    }

    // Row divider
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN, y + rowH);
    ctx.lineTo(PAGE_W - MARGIN, y + rowH);
    ctx.stroke();

    // 1. Date
    ctx.fillStyle = '#334155';
    ctx.font = `600 15px ${SANS_FONT}`;
    ctx.fillText(formatDateDisplay(entry.Date), cols[0].x, y + 24);
    ctx.fillStyle = '#64748B';
    ctx.font = `500 13px ${SANS_FONT}`;
    ctx.fillText(entry.Payment_Mode, cols[0].x, y + 44);

    // 2. Type & Category
    ctx.fillStyle = '#0F172A';
    ctx.font = `600 15px ${SANS_FONT}`;
    const catText = entry.Sub_Category
      ? `${entry.Category} › ${entry.Sub_Category}`
      : entry.Category;
    ctx.fillText(truncateText(ctx, catText, cols[1].w), cols[1].x, y + 24);
    ctx.fillStyle = '#64748B';
    ctx.font = `500 13px ${SANS_FONT}`;
    ctx.fillText(
      truncateText(
        ctx,
        `${entry.Type} · ${getCategoryHindi(entry.Category, customCategories)}`,
        cols[1].w
      ),
      cols[1].x,
      y + 44
    );

    // 3. Description & Bill No
    ctx.fillStyle = '#0F172A';
    ctx.font = `600 15px ${SANS_FONT}`;
    ctx.fillText(truncateText(ctx, entry.Description, cols[2].w), cols[2].x, y + 24);
    if (entry.Bill_No) {
      ctx.fillStyle = '#475569';
      ctx.font = `500 13px ${MONO_FONT}`;
      ctx.fillText(`Bill #${entry.Bill_No}`, cols[2].x, y + 44);
    }

    // 4. Account / Party
    const accDisplay =
      entry.Type === 'Transfer'
        ? `${entry.From_Account} → ${entry.To_Account}`
        : entry.Type === 'Udhar'
          ? `Party: ${entry.From_Account}`
          : entry.Account || entry.From_Account || entry.To_Account || '—';
    ctx.fillStyle = '#334155';
    ctx.font = `500 14px ${SANS_FONT}`;
    ctx.fillText(truncateText(ctx, accDisplay, cols[3].w), cols[3].x, y + 32);

    // 5. Amount
    const sign = entry.Type === 'Cash In' ? '+' : entry.Type === 'Expense' ? '-' : '';
    ctx.fillStyle =
      entry.Type === 'Cash In'
        ? '#047857'
        : entry.Type === 'Expense'
          ? '#BE123C'
          : entry.Type === 'Udhar'
            ? '#B45309'
            : '#1D4ED8';
    ctx.font = `700 17px ${MONO_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${sign}${formatINR(entry.Amount)}`, cols[4].x, y + 34);
    ctx.textAlign = 'left';

    y += rowH;
  });

  // Top Expense Categories Summary at end
  if (expenseSplit.length > 0) {
    const neededH = 60 + expenseSplit.length * 32;
    if (y + neededH > BOTTOM_LIMIT) {
      startNewPage(false);
    } else {
      y += 28;
    }

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 18px ${SANS_FONT}`;
    ctx.fillText('Top Expense Categories · मुख्य खर्च मद', MARGIN, y + 18);
    y += 32;

    expenseSplit.forEach((cat) => {
      drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 28, 6, '#F8FAFC');
      ctx.fillStyle = '#1E293B';
      ctx.font = `600 14px ${SANS_FONT}`;
      ctx.fillText(`${cat.category} (${cat.labelHi})`, MARGIN + 12, y + 19);

      ctx.textAlign = 'right';
      ctx.font = `700 14px ${MONO_FONT}`;
      ctx.fillText(
        `${formatINR(cat.amount)} (${cat.percentage}%)`,
        PAGE_W - MARGIN - 12,
        y + 19
      );
      ctx.textAlign = 'left';
      y += 32;
    });
  }

  stampFooters(canvases, 'EVS Public School · Finance & Cash Ledger');
  saveCanvasesAsPdf(canvases, `EVS_Public_School_Report_${getTodayISO()}.pdf`);
}

export function exportPartyStatementPdf(params: {
  partyName: string;
  partySummary: UdharPartySummary;
  rows: Array<{
    entry: FinanceEntry;
    isRepay: boolean;
    kindLabel: string;
    runningBalance: number;
  }>;
}): void {
  const { partyName, partySummary, rows } = params;

  const canvases: HTMLCanvasElement[] = [];
  let page = createPageCanvas();
  canvases.push(page.canvas);
  let ctx = page.ctx;
  let y = MARGIN;

  // Header Banner
  drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 108, 12, '#0F5132');
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 28px ${SANS_FONT}`;
  ctx.fillText(
    truncateText(ctx, `EVS PUBLIC SCHOOL — ${partyName} (Udhar Statement)`, CONTENT_W - 260),
    MARGIN + 26,
    y + 46
  );
  ctx.fillStyle = '#D1FAE5';
  ctx.font = `500 17px ${SANS_FONT}`;
  ctx.fillText(
    `कब लिया, कब चुकाया और अभी कितना बाकी है · ${rows.length} Entries`,
    MARGIN + 26,
    y + 82
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ECFDF5';
  ctx.font = `600 16px ${SANS_FONT}`;
  ctx.fillText(`Date: ${formatDateDisplay(getTodayISO())}`, PAGE_W - MARGIN - 26, y + 46);
  ctx.textAlign = 'left';
  y += 128;

  // 3 Summary Cards
  const cardGap = 18;
  const cardW = (CONTENT_W - cardGap * 2) / 3;
  const cards = [
    {
      label: 'Total Taken / Bills',
      val: formatINR(partySummary.totalTaken),
      color: '#0F172A',
      bg: '#F8FAFC',
      border: '#CBD5E1',
    },
    {
      label: 'Total Repaid · चुकाया',
      val: formatINR(partySummary.totalRepaid),
      color: '#047857',
      bg: '#ECFDF5',
      border: '#A7F3D0',
    },
    {
      label: 'Pending · अभी बाकी',
      val: partySummary.remaining > 0 ? formatINR(partySummary.remaining) : '₹0 (Settled)',
      color: partySummary.remaining > 0 ? '#BE123C' : '#047857',
      bg: '#FFFBEB',
      border: '#FDE68A',
    },
  ];
  cards.forEach((c, idx) => {
    const cx = MARGIN + idx * (cardW + cardGap);
    drawRoundedRect(ctx, cx, y, cardW, 92, 10, c.bg, c.border);
    ctx.fillStyle = '#475569';
    ctx.font = `600 16px ${SANS_FONT}`;
    ctx.fillText(c.label, cx + 18, y + 32);
    ctx.fillStyle = c.color;
    ctx.font = `700 26px ${MONO_FONT}`;
    ctx.fillText(c.val, cx + 18, y + 72);
  });
  y += 116;

  const cols = [
    { x: MARGIN + 14, w: 130, label: 'Date', align: 'left' as const },
    { x: MARGIN + 155, w: 610, label: 'Details & Description · विवरण', align: 'left' as const },
    { x: MARGIN + 920, w: 145, label: 'Amount', align: 'right' as const },
    { x: MARGIN + CONTENT_W - 14, w: 165, label: 'Balance · बाकी', align: 'right' as const },
  ];

  const drawHeader = () => {
    drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 42, 8, '#0F172A');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 16px ${SANS_FONT}`;
    cols.forEach((c) => {
      ctx.textAlign = c.align;
      ctx.fillText(c.label, c.x, y + 27);
    });
    ctx.textAlign = 'left';
    y += 48;
  };

  drawHeader();

  rows.forEach((row, idx) => {
    const rowH = 56;
    if (y + rowH > BOTTOM_LIMIT) {
      page = createPageCanvas();
      canvases.push(page.canvas);
      ctx = page.ctx;
      y = MARGIN;
      ctx.fillStyle = '#0F5132';
      ctx.font = `700 20px ${SANS_FONT}`;
      ctx.fillText(`EVS PUBLIC SCHOOL — ${partyName} (cont.)`, MARGIN, y + 22);
      y += 42;
      drawHeader();
    }

    if (idx % 2 === 1) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(MARGIN, y, CONTENT_W, rowH);
    }

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN, y + rowH);
    ctx.lineTo(PAGE_W - MARGIN, y + rowH);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = `600 15px ${SANS_FONT}`;
    ctx.fillText(formatDateDisplay(row.entry.Date), cols[0].x, y + 32);

    ctx.fillStyle = '#0F172A';
    ctx.font = `600 15px ${SANS_FONT}`;
    ctx.fillText(truncateText(ctx, row.entry.Description, cols[1].w), cols[1].x, y + 24);
    ctx.fillStyle = '#64748B';
    ctx.font = `500 13px ${SANS_FONT}`;
    const meta = [
      row.kindLabel,
      row.entry.Sub_Category || '',
      row.entry.Bill_No ? `Bill #${row.entry.Bill_No}` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    ctx.fillText(truncateText(ctx, meta, cols[1].w), cols[1].x, y + 44);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.isRepay ? '#047857' : '#B45309';
    ctx.font = `700 16px ${MONO_FONT}`;
    ctx.fillText(
      `${row.isRepay ? '-' : '+'}${formatINR(row.entry.Amount)}`,
      cols[2].x,
      y + 34
    );

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 16px ${MONO_FONT}`;
    ctx.fillText(formatINR(row.runningBalance), cols[3].x, y + 34);
    ctx.textAlign = 'left';

    y += rowH;
  });

  stampFooters(canvases, `EVS Public School · Udhar Statement (${partyName})`);
  const safeParty = partyName.replace(/[^a-z0-9]/gi, '_');
  saveCanvasesAsPdf(canvases, `EVS_Udhar_${safeParty}_${getTodayISO()}.pdf`);
}
