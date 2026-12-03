import {
  ACCOUNT_LABELS_HI,
  CATEGORIES,
  DEFAULT_ACCOUNTS,
  LOAN_REPAID_CATEGORY,
  LOAN_TAKEN_CATEGORY,
  PARTNER_INVESTMENT_CATEGORY,
  SUB_CATEGORIES,
  TRANSFER_CATEGORY,
} from '../data/constants';
import {
  AccountSummary,
  CategoryBreakdownItem,
  FinanceEntry,
  GoogleSheetRowPayload,
  PartnerShareItem,
  SubCategoryBreakdownItem,
  UdharPartyKind,
  UdharPartySummary,
  UdharSummary,
} from '../types/finance';

export function formatINR(amount: number): string {
  const isNegative = amount < 0;
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.abs(Math.round(amount)));
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getTodayISO(): string {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().split('T')[0];
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-');
  if (!year || !month) return monthKey;
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function getCategoryHindi(categoryEn: string): string {
  if (categoryEn === TRANSFER_CATEGORY) {
    return 'आपसी जमा / लेन-देन';
  }
  const found = CATEGORIES.find((c) => c.en === categoryEn || c.id === categoryEn);
  return found ? found.shortHi : categoryEn;
}

export function getSubCategoryHindi(subCatEn: string, categoryEn?: string): string {
  const clean = subCatEn.trim();
  if (!clean) return 'अन्य / बिना सब-कैटेगरी';
  if (categoryEn && SUB_CATEGORIES[categoryEn]) {
    const match = SUB_CATEGORIES[categoryEn].find(
      (s) => s.en === clean || s.id === clean
    );
    if (match) return match.hi;
  }
  for (const list of Object.values(SUB_CATEGORIES)) {
    const match = list.find((s) => s.en === clean || s.id === clean);
    if (match) return match.hi;
  }
  return clean;
}

export function getAccountHindi(accountName: string): string {
  return ACCOUNT_LABELS_HI[accountName] || accountName;
}

export function calculateFinancialSummary(
  entries: FinanceEntry[],
  knownAccounts: string[]
) {
  let totalCashIn = 0;
  let totalExpense = 0;

  const accountMap = new Map<string, AccountSummary>();

  const ensureAccount = (name: string): AccountSummary => {
    const cleanName = name.trim();
    if (!accountMap.has(cleanName)) {
      accountMap.set(cleanName, {
        name: cleanName,
        totalIn: 0,
        totalOut: 0,
        transferIn: 0,
        transferOut: 0,
        balance: 0,
        entryCount: 0,
      });
    }
    return accountMap.get(cleanName)!;
  };

  DEFAULT_ACCOUNTS.forEach((acc) => ensureAccount(acc));
  knownAccounts.forEach((acc) => {
    if (acc.trim()) ensureAccount(acc);
  });

  for (const entry of entries) {
    const amt = Number(entry.Amount) || 0;
    if (entry.Type === 'Cash In') {
      totalCashIn += amt;
      if (entry.Account) {
        const acc = ensureAccount(entry.Account);
        acc.totalIn += amt;
        acc.balance += amt;
        acc.entryCount += 1;
      }
    } else if (entry.Type === 'Expense') {
      totalExpense += amt;
      if (entry.Account) {
        const acc = ensureAccount(entry.Account);
        acc.totalOut += amt;
        acc.balance -= amt;
        acc.entryCount += 1;
      }
    } else if (entry.Type === 'Transfer') {
      if (entry.From_Account) {
        const fromAcc = ensureAccount(entry.From_Account);
        fromAcc.transferOut += amt;
        fromAcc.balance -= amt;
        fromAcc.entryCount += 1;
      }
      if (entry.To_Account) {
        const toAcc = ensureAccount(entry.To_Account);
        toAcc.transferIn += amt;
        toAcc.balance += amt;
        toAcc.entryCount += 1;
      }
    }
  }

  const netBalance = totalCashIn - totalExpense;
  const accounts = Array.from(accountMap.values());

  const schoolCashBal = accountMap.get('School Cash')?.balance ?? 0;
  const schoolOnlineBal = accountMap.get('Online / Bank')?.balance ?? 0;
  const schoolCombinedBal = schoolCashBal + schoolOnlineBal;

  return {
    totalCashIn,
    totalExpense,
    netBalance,
    schoolCashBal,
    schoolOnlineBal,
    schoolCombinedBal,
    accounts,
  };
}

export function calculateCategoryBreakdown(
  entries: FinanceEntry[],
  type: 'Expense' | 'Cash In' = 'Expense'
): CategoryBreakdownItem[] {
  const filtered = entries.filter((e) => e.Type === type);
  const total = filtered.reduce((sum, e) => sum + (Number(e.Amount) || 0), 0);
  const map = new Map<
    string,
    {
      amount: number;
      count: number;
      hasSubCats: boolean;
      subMap: Map<string, { amount: number; count: number }>;
    }
  >();

  for (const entry of filtered) {
    const key = entry.Category || 'Staff & General';
    const amt = Number(entry.Amount) || 0;
    const subKey = (entry.Sub_Category || '').trim();
    const current = map.get(key) || {
      amount: 0,
      count: 0,
      hasSubCats: false,
      subMap: new Map<string, { amount: number; count: number }>(),
    };
    current.amount += amt;
    current.count += 1;
    if (subKey) {
      current.hasSubCats = true;
    }
    const existingSub = current.subMap.get(subKey) || { amount: 0, count: 0 };
    existingSub.amount += amt;
    existingSub.count += 1;
    current.subMap.set(subKey, existingSub);
    map.set(key, current);
  }

  return Array.from(map.entries())
    .map(([category, stats]) => {
      let subCategories: SubCategoryBreakdownItem[] = [];
      if (stats.hasSubCats) {
        subCategories = Array.from(stats.subMap.entries())
          .map(([subKey, subStats]) => ({
            subCategory: subKey || 'Other / Unspecified',
            labelHi: subKey
              ? getSubCategoryHindi(subKey, category)
              : 'अन्य / बिना सब-कैटेगरी',
            amount: subStats.amount,
            percentage:
              stats.amount > 0
                ? Math.round((subStats.amount / stats.amount) * 100)
                : 0,
            count: subStats.count,
          }))
          .sort((a, b) => b.amount - a.amount);
      }

      return {
        category,
        labelHi: getCategoryHindi(category),
        amount: stats.amount,
        percentage: total > 0 ? Math.round((stats.amount / total) * 100) : 0,
        count: stats.count,
        subCategories,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function calculatePartnerShares(
  entries: FinanceEntry[],
  knownAccounts: string[]
): { totalInvested: number; partners: PartnerShareItem[] } {
  const investmentEntries = entries.filter(
    (e) => e.Type === 'Cash In' && e.Category === PARTNER_INVESTMENT_CATEGORY
  );

  const statsMap = new Map<string, { amount: number; count: number }>();

  // Always seed person accounts (Salik, Mujahir Sir, + custom added persons)
  knownAccounts.forEach((acc) => {
    const clean = acc.trim();
    if (clean && clean !== 'School Cash' && clean !== 'Online / Bank') {
      statsMap.set(clean, { amount: 0, count: 0 });
    }
  });

  let totalInvested = 0;

  for (const entry of investmentEntries) {
    const partnerName = (entry.From_Account || entry.Account || '').trim();
    if (!partnerName) continue;
    const amt = Number(entry.Amount) || 0;
    totalInvested += amt;
    const current = statsMap.get(partnerName) || { amount: 0, count: 0 };
    current.amount += amt;
    current.count += 1;
    statsMap.set(partnerName, current);
  }

  const sortedBase = Array.from(statsMap.entries())
    .map(([partner, stats]) => ({
      partner,
      investedAmount: stats.amount,
      percentage:
        totalInvested > 0
          ? Math.round((stats.amount / totalInvested) * 1000) / 10
          : 0,
      entryCount: stats.count,
    }))
    .sort((a, b) => b.investedAmount - a.investedAmount);

  const hasComparison = sortedBase.length >= 2 && totalInvested > 0;
  const top = sortedBase[0];
  const runnerUp = sortedBase[1];

  const partners: PartnerShareItem[] = sortedBase.map((item, idx) => {
    if (!hasComparison || !top || !runnerUp) {
      return {
        ...item,
        diffAmount: 0,
        diffPercentage: 0,
        relativeMorePercent: 0,
        isTop: idx === 0 && item.investedAmount > 0,
        comparedTo: '',
      };
    }

    if (idx === 0) {
      const diffAmount = item.investedAmount - runnerUp.investedAmount;
      const diffPercentage =
        Math.round((item.percentage - runnerUp.percentage) * 10) / 10;
      const relativeMorePercent =
        runnerUp.investedAmount > 0
          ? Math.round((diffAmount / runnerUp.investedAmount) * 1000) / 10
          : diffAmount > 0
            ? 100
            : 0;
      return {
        ...item,
        diffAmount,
        diffPercentage,
        relativeMorePercent,
        isTop: diffAmount > 0,
        comparedTo: runnerUp.partner,
      };
    }

    const diffAmount = item.investedAmount - top.investedAmount;
    const diffPercentage =
      Math.round((item.percentage - top.percentage) * 10) / 10;
    return {
      ...item,
      diffAmount,
      diffPercentage,
      relativeMorePercent: 0,
      isTop: false,
      comparedTo: top.partner,
    };
  });

  return { totalInvested, partners };
}

export function calculateUdharSummary(entries: FinanceEntry[]): UdharSummary {
  const map = new Map<
    string,
    {
      cashLoanTaken: number;
      creditBillTaken: number;
      totalRepaid: number;
      entryCount: number;
    }
  >();

  const ensureParty = (name: string) => {
    const clean = name.trim();
    if (!map.has(clean)) {
      map.set(clean, {
        cashLoanTaken: 0,
        creditBillTaken: 0,
        totalRepaid: 0,
        entryCount: 0,
      });
    }
    return map.get(clean)!;
  };

  let totalCashLoansTaken = 0;
  let totalCreditBills = 0;
  let totalRepaid = 0;

  for (const entry of entries) {
    const amt = Number(entry.Amount) || 0;
    if (entry.Type === 'Cash In' && entry.Category === LOAN_TAKEN_CATEGORY) {
      const party = (entry.From_Account || entry.Description || '').trim();
      if (!party) continue;
      const stats = ensureParty(party);
      stats.cashLoanTaken += amt;
      stats.entryCount += 1;
      totalCashLoansTaken += amt;
    } else if (entry.Type === 'Udhar') {
      const party = (entry.From_Account || entry.Description || '').trim();
      if (!party) continue;
      const stats = ensureParty(party);
      stats.creditBillTaken += amt;
      stats.entryCount += 1;
      totalCreditBills += amt;
    } else if (
      entry.Type === 'Expense' &&
      entry.Category === LOAN_REPAID_CATEGORY
    ) {
      const party = (entry.To_Account || entry.Description || '').trim();
      if (!party) continue;
      const stats = ensureParty(party);
      stats.totalRepaid += amt;
      stats.entryCount += 1;
      totalRepaid += amt;
    }
  }

  const parties: UdharPartySummary[] = Array.from(map.entries())
    .map(([party, stats]) => {
      const totalTaken = stats.cashLoanTaken + stats.creditBillTaken;
      const remaining = totalTaken - stats.totalRepaid;
      let kind: UdharPartyKind = 'loan';
      if (stats.cashLoanTaken > 0 && stats.creditBillTaken > 0) {
        kind = 'mixed';
      } else if (stats.creditBillTaken > 0) {
        kind = 'credit';
      }
      return {
        party,
        kind,
        cashLoanTaken: stats.cashLoanTaken,
        creditBillTaken: stats.creditBillTaken,
        totalTaken,
        totalRepaid: stats.totalRepaid,
        remaining,
        entryCount: stats.entryCount,
      };
    })
    .sort((a, b) => {
      if (b.remaining !== a.remaining) return b.remaining - a.remaining;
      return b.totalTaken - a.totalTaken;
    });

  const totalTaken = totalCashLoansTaken + totalCreditBills;
  const totalRemaining = totalTaken - totalRepaid;

  return {
    totalCashLoansTaken,
    totalCreditBills,
    totalTaken,
    totalRepaid,
    totalRemaining,
    parties,
  };
}

export function toGoogleSheetPayload(entry: FinanceEntry): GoogleSheetRowPayload {
  return {
    Date: entry.Date,
    Type: entry.Type,
    Category: entry.Category,
    Sub_Category: entry.Sub_Category || '',
    Description: entry.Description,
    Amount: entry.Amount,
    Account: entry.Account,
    From_Account: entry.From_Account,
    To_Account: entry.To_Account,
    Payment_Mode: entry.Payment_Mode,
    Created_At: entry.Created_At,
    Entry_ID: entry.id,
  };
}

export function isValidHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

async function postToSheetScript(
  webhookUrl: string,
  body: unknown
): Promise<{ ok: boolean; error?: string }> {
  if (!isValidHttpsUrl(webhookUrl)) {
    return { ok: false, error: 'Please enter a valid https:// Google Apps Script URL.' };
  }

  try {
    await fetch(webhookUrl.trim(), {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(body),
    });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error while syncing.',
    };
  }
}

export async function syncToGoogleSheet(
  webhookUrl: string,
  entries: FinanceEntry | FinanceEntry[]
): Promise<{ ok: boolean; error?: string }> {
  const list = Array.isArray(entries) ? entries : [entries];
  if (list.length === 1) {
    return postToSheetScript(webhookUrl, {
      action: 'upsert',
      entry: toGoogleSheetPayload(list[0]),
    });
  }
  return postToSheetScript(webhookUrl, {
    action: 'sync_all',
    entries: list.map(toGoogleSheetPayload),
  });
}

export async function syncDeleteFromGoogleSheet(
  webhookUrl: string,
  entryId: string
): Promise<{ ok: boolean; error?: string }> {
  return postToSheetScript(webhookUrl, {
    action: 'delete',
    id: entryId,
  });
}

export async function pullFromGoogleSheet(
  webhookUrl: string
): Promise<{ ok: boolean; entries?: FinanceEntry[]; error?: string }> {
  if (!isValidHttpsUrl(webhookUrl)) {
    return { ok: false, error: 'Please enter a valid https:// Google Apps Script URL.' };
  }

  try {
    const sep = webhookUrl.includes('?') ? '&' : '?';
    const res = await fetch(`${webhookUrl.trim()}${sep}action=pull&_t=${Date.now()}`, {
      method: 'GET',
      redirect: 'follow',
    });

    if (!res.ok) {
      return { ok: false, error: `Sheet returned HTTP ${res.status}` };
    }

    const data = (await res.json()) as {
      status?: string;
      rows?: Array<Partial<GoogleSheetRowPayload>>;
    };

    if (!data || !Array.isArray(data.rows)) {
      return {
        ok: false,
        error: 'Old script version detected on Sheet. Re-paste & deploy the updated 2-Way Sync script.',
      };
    }

    const entries: FinanceEntry[] = data.rows.map((r, idx) => {
      const validType =
        r.Type === 'Cash In' ||
        r.Type === 'Expense' ||
        r.Type === 'Transfer' ||
        r.Type === 'Udhar'
          ? r.Type
          : 'Expense';
      const validMode = r.Payment_Mode === 'Online' ? 'Online' : 'Cash';
      return {
        id: String(r.Entry_ID || `sheet-row-${idx}`),
        Date: String(r.Date || getTodayISO()).slice(0, 10),
        Type: validType,
        Category: String(r.Category || 'Staff & General'),
        Sub_Category: String(r.Sub_Category || '').trim(),
        Description: String(r.Description || ''),
        Amount: Number(r.Amount) || 0,
        Account: String(r.Account || ''),
        From_Account: String(r.From_Account || ''),
        To_Account: String(r.To_Account || ''),
        Payment_Mode: validMode,
        Created_At: String(r.Created_At || new Date().toISOString()),
        syncStatus: 'synced',
      };
    });

    return { ok: true, entries };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to fetch from Google Sheet.',
    };
  }
}

export function exportEntriesToCsv(entries: FinanceEntry[]): void {
  const headers = [
    'Date',
    'Type',
    'Category',
    'Sub_Category',
    'Description',
    'Amount',
    'Account',
    'From_Account',
    'To_Account',
    'Payment_Mode',
    'Created_At',
  ];

  const escapeCell = (value: string | number) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = entries.map((e) =>
    [
      e.Date,
      e.Type,
      e.Category,
      e.Sub_Category || '',
      e.Description,
      e.Amount,
      e.Account,
      e.From_Account,
      e.To_Account,
      e.Payment_Mode,
      e.Created_At,
    ]
      .map(escapeCell)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `EVS_Public_School_Ledger_${getTodayISO()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
