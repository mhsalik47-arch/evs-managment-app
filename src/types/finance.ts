export type EntryType = 'Cash In' | 'Expense' | 'Transfer' | 'Udhar';

export type PaymentMode = 'Cash' | 'Online';

export interface CategoryOption {
  id: string;
  en: string;
  hi: string;
  shortEn: string;
  shortHi: string;
  forTypes: EntryType[];
}

export interface SubCategoryOption {
  id: string;
  en: string;
  hi: string;
}

export interface FinanceEntry {
  id: string;
  Date: string; // YYYY-MM-DD
  Type: EntryType;
  Category: string;
  Sub_Category?: string;
  Description: string;
  Amount: number;
  Account: string; // For Cash In / Expense
  From_Account: string; // For Transfer / Partner Investment / Lender or Credit Party
  To_Account: string; // For Transfer / Loan Repayment Party / Credit Bill marker
  Payment_Mode: PaymentMode;
  Created_At: string; // ISO timestamp
  syncStatus?: 'local' | 'synced' | 'failed';
}

export interface GoogleSheetRowPayload {
  Date: string;
  Type: EntryType;
  Category: string;
  Sub_Category: string;
  Description: string;
  Amount: number;
  Account: string;
  From_Account: string;
  To_Account: string;
  Payment_Mode: PaymentMode;
  Created_At: string;
  Entry_ID: string;
}

export interface AccountSummary {
  name: string;
  totalIn: number;
  totalOut: number;
  transferIn: number;
  transferOut: number;
  balance: number;
  entryCount: number;
}

export interface SubCategoryBreakdownItem {
  subCategory: string;
  labelHi: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface CategoryBreakdownItem {
  category: string;
  labelHi: string;
  amount: number;
  percentage: number;
  count: number;
  subCategories: SubCategoryBreakdownItem[];
}

export interface PartnerShareItem {
  partner: string;
  investedAmount: number;
  percentage: number;
  entryCount: number;
  diffAmount: number;
  diffPercentage: number;
  relativeMorePercent: number;
  isTop: boolean;
  comparedTo: string;
}

export type UdharPartyKind = 'loan' | 'credit' | 'mixed';

export interface UdharPartySummary {
  party: string;
  kind: UdharPartyKind;
  cashLoanTaken: number;
  creditBillTaken: number;
  totalTaken: number;
  totalRepaid: number;
  remaining: number;
  entryCount: number;
}

export interface UdharSummary {
  totalCashLoansTaken: number;
  totalCreditBills: number;
  totalTaken: number;
  totalRepaid: number;
  totalRemaining: number;
  parties: UdharPartySummary[];
}

export interface UdharRepayPrefill {
  party: string;
  amount: number;
  nonce: number;
}

export interface SheetSettings {
  webhookUrl: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
}
