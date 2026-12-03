export type EntryType = 'Cash In' | 'Expense' | 'Transfer';

export type PaymentMode = 'Cash' | 'Online';

export interface CategoryOption {
  id: string;
  en: string;
  hi: string;
  shortEn: string;
  shortHi: string;
  forTypes: EntryType[];
}

export interface FinanceEntry {
  id: string;
  Date: string; // YYYY-MM-DD
  Type: EntryType;
  Category: string;
  Description: string;
  Amount: number;
  Account: string; // For Cash In / Expense
  From_Account: string; // For Transfer
  To_Account: string; // For Transfer
  Payment_Mode: PaymentMode;
  Created_At: string; // ISO timestamp
  syncStatus?: 'local' | 'synced' | 'failed';
}

export interface GoogleSheetRowPayload {
  Date: string;
  Type: EntryType;
  Category: string;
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

export interface CategoryBreakdownItem {
  category: string;
  labelHi: string;
  amount: number;
  percentage: number;
  count: number;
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

export interface SheetSettings {
  webhookUrl: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
}
