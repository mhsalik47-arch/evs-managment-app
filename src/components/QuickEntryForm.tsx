import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  HandCoins,
  Plus,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_QUICK_DESCRIPTIONS,
  LOAN_REPAID_CATEGORY,
  LOAN_TAKEN_CATEGORY,
  PARTNER_INVESTMENT_CATEGORY,
  QUICK_DESCRIPTIONS,
  SUB_CATEGORIES,
  TRANSFER_CATEGORY,
} from '../data/constants';
import {
  EntryType,
  FinanceEntry,
  PaymentMode,
  SubCategoryOption,
  UdharPartySummary,
  UdharRepayPrefill,
} from '../types/finance';
import { formatINR, getAccountHindi, getTodayISO } from '../utils/finance';

type UdharSubMode = 'taken' | 'credit' | 'repaid';

interface QuickEntryFormProps {
  accounts: string[];
  customSubCategories: Record<string, string[]>;
  udharParties: UdharPartySummary[];
  repayPrefill: UdharRepayPrefill | null;
  onAddAccount: (newName: string) => void;
  onAddSubCategory: (category: string, newSub: string) => void;
  onSaveEntry: (
    data:
      | Omit<FinanceEntry, 'id' | 'Created_At' | 'syncStatus'>
      | Array<Omit<FinanceEntry, 'id' | 'Created_At' | 'syncStatus'>>,
    editingId?: string
  ) => void;
  editingEntry: FinanceEntry | null;
  onCancelEdit: () => void;
}

export function QuickEntryForm({
  accounts,
  customSubCategories,
  udharParties,
  repayPrefill,
  onAddAccount,
  onAddSubCategory,
  onSaveEntry,
  editingEntry,
  onCancelEdit,
}: QuickEntryFormProps) {
  const personAccounts = accounts.filter(
    (a) => a !== 'School Cash' && a !== 'Online / Bank'
  );

  const [entryType, setEntryType] = useState<EntryType>('Expense');
  const [udharSubMode, setUdharSubMode] = useState<UdharSubMode>('taken');
  const [udharParty, setUdharParty] = useState<string>('');
  const [date, setDate] = useState<string>(getTodayISO());
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>(CATEGORIES[0].en);
  const [subCategory, setSubCategory] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [account, setAccount] = useState<string>('School Cash');
  const [partnerName, setPartnerName] = useState<string>(
    personAccounts[0] || 'Salik'
  );
  const [depositAccount, setDepositAccount] = useState<string>('Online / Bank');
  const [fromAccount, setFromAccount] = useState<string>('Online / Bank');
  const [toAccount, setToAccount] = useState<string>('Salik');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Cash');
  const [paidFromOwnPocket, setPaidFromOwnPocket] = useState<boolean>(false);

  const [showAddAccount, setShowAddAccount] = useState(false);
  const [newAccountName, setNewAccountName] = useState('');
  const [showAddSubCat, setShowAddSubCat] = useState(false);
  const [newSubCatName, setNewSubCatName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const isPartnerInvestment =
    entryType === 'Cash In' && category === PARTNER_INVESTMENT_CATEGORY;
  const isPartnerExpense =
    !editingEntry &&
    (entryType === 'Expense' ||
      (entryType === 'Udhar' && udharSubMode === 'repaid')) &&
    account !== 'School Cash' &&
    account !== 'Online / Bank';

  const lastAppliedRepayNonceRef = useRef<number>(0);

  useEffect(() => {
    if (
      repayPrefill &&
      !editingEntry &&
      repayPrefill.nonce !== lastAppliedRepayNonceRef.current
    ) {
      lastAppliedRepayNonceRef.current = repayPrefill.nonce;
      setEntryType('Udhar');
      setUdharSubMode('repaid');
      setUdharParty(repayPrefill.party);
      if (repayPrefill.amount > 0) {
        setAmount(String(Math.round(repayPrefill.amount)));
      }
      setDescription(`Udhar Return — ${repayPrefill.party}`);
      setPaidFromOwnPocket(false);
      setErrorMsg('');
    }
  }, [repayPrefill, editingEntry]);

  useEffect(() => {
    if (editingEntry) {
      const isLoanTakenEdit =
        editingEntry.Type === 'Cash In' &&
        editingEntry.Category === LOAN_TAKEN_CATEGORY;
      const isLoanRepaidEdit =
        editingEntry.Type === 'Expense' &&
        editingEntry.Category === LOAN_REPAID_CATEGORY;

      if (editingEntry.Type === 'Udhar') {
        setEntryType('Udhar');
        setUdharSubMode('credit');
        setUdharParty(editingEntry.From_Account || '');
        setCategory(editingEntry.Category || CATEGORIES[0].en);
      } else if (isLoanTakenEdit) {
        setEntryType('Udhar');
        setUdharSubMode('taken');
        setUdharParty(editingEntry.From_Account || '');
      } else if (isLoanRepaidEdit) {
        setEntryType('Udhar');
        setUdharSubMode('repaid');
        setUdharParty(editingEntry.To_Account || '');
      } else {
        setEntryType(editingEntry.Type);
        setCategory(editingEntry.Category || CATEGORIES[0].en);
      }

      setDate(editingEntry.Date);
      setAmount(String(editingEntry.Amount));
      setSubCategory(editingEntry.Sub_Category || '');
      setDescription(editingEntry.Description);
      setAccount(editingEntry.Account || accounts[0] || 'School Cash');
      if (
        editingEntry.Type === 'Cash In' &&
        editingEntry.Category === PARTNER_INVESTMENT_CATEGORY
      ) {
        const pName =
          editingEntry.From_Account ||
          (editingEntry.Account !== 'School Cash' &&
          editingEntry.Account !== 'Online / Bank'
            ? editingEntry.Account
            : personAccounts[0] || 'Salik');
        setPartnerName(pName);
        if (
          editingEntry.Account === 'School Cash' ||
          editingEntry.Account === 'Online / Bank'
        ) {
          setDepositAccount(editingEntry.Account);
        } else {
          setDepositAccount('SELF');
        }
      }
      setFromAccount(editingEntry.From_Account || 'Online / Bank');
      setToAccount(editingEntry.To_Account || 'Salik');
      setPaymentMode(editingEntry.Payment_Mode);
      setPaidFromOwnPocket(false);
      setShowAddSubCat(false);
      setErrorMsg('');
    }
  }, [editingEntry, accounts]);

  const handleTypeChange = (type: EntryType) => {
    setEntryType(type);
    setErrorMsg('');
    setShowAddSubCat(false);
    if (type !== 'Expense' && type !== 'Udhar') {
      setPaidFromOwnPocket(false);
    }
    if (type === 'Cash In') {
      const cashInValid = CATEGORIES.some(
        (c) =>
          c.en === category &&
          c.forTypes.includes('Cash In') &&
          c.en !== LOAN_TAKEN_CATEGORY
      );
      if (!cashInValid) {
        setCategory('Admission & Tuition Fees');
        setSubCategory('');
      }
    } else if (type === 'Expense' || type === 'Udhar') {
      const expenseValid = CATEGORIES.some(
        (c) =>
          c.en === category &&
          c.forTypes.includes('Expense') &&
          c.en !== LOAN_REPAID_CATEGORY
      );
      if (!expenseValid) {
        setCategory(CATEGORIES[0].en);
        setSubCategory('');
      }
    }
  };

  const handleSelectCategory = (catEn: string) => {
    if (catEn === LOAN_TAKEN_CATEGORY) {
      setEntryType('Udhar');
      setUdharSubMode('taken');
      setSubCategory('');
      return;
    }
    if (catEn === LOAN_REPAID_CATEGORY) {
      setEntryType('Udhar');
      setUdharSubMode('repaid');
      setSubCategory('');
      return;
    }
    if (catEn !== category) {
      setSubCategory('');
      setShowAddSubCat(false);
    }
    setCategory(catEn);
    if (catEn === PARTNER_INVESTMENT_CATEGORY) {
      setSubCategory('');
      setPaymentMode(depositAccount === 'School Cash' ? 'Cash' : 'Online');
    }
  };

  const handleCreateSubCategory = () => {
    const trimmed = newSubCatName.trim();
    if (!trimmed) return;
    onAddSubCategory(category, trimmed);
    setSubCategory(trimmed);
    setNewSubCatName('');
    setShowAddSubCat(false);
  };

  const handleSelectAccount = (accName: string) => {
    setAccount(accName);
    if (accName === 'Online / Bank') {
      setPaymentMode('Online');
      setPaidFromOwnPocket(false);
    } else if (accName === 'School Cash') {
      setPaymentMode('Cash');
      setPaidFromOwnPocket(false);
    }
  };

  const handleSelectDepositAccount = (target: string) => {
    setDepositAccount(target);
    if (target === 'Online / Bank') {
      setPaymentMode('Online');
    } else if (target === 'School Cash') {
      setPaymentMode('Cash');
    }
  };

  const handleCreateAccount = () => {
    const trimmed = newAccountName.trim();
    if (!trimmed) return;
    onAddAccount(trimmed);
    if (entryType === 'Transfer') {
      setToAccount(trimmed);
    } else if (isPartnerInvestment) {
      setPartnerName(trimmed);
    } else {
      setAccount(trimmed);
    }
    setNewAccountName('');
    setShowAddAccount(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsedAmount = Number(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setErrorMsg('Please enter a valid amount (कृपया सही रकम दर्ज करें)');
      return;
    }

    if (entryType === 'Transfer') {
      if (!fromAccount || !toAccount || fromAccount === toAccount) {
        setErrorMsg(
          'From and To accounts must be different (दोनों खाते अलग-अलग होने चाहिए)'
        );
        return;
      }
    }

    if (isPartnerInvestment && !partnerName.trim()) {
      setErrorMsg('Please select which partner invested (पार्टनर चुनें)');
      return;
    }

    if (entryType === 'Udhar' && !udharParty.trim()) {
      setErrorMsg(
        'Please enter lender or shop/mistri name (किससे उधार लिया या किसका बकाया है, नाम लिखें)'
      );
      return;
    }

    const entryDate = date || getTodayISO();
    const roundedAmount = Math.round(parsedAmount);

    if (entryType === 'Udhar') {
      const cleanParty = udharParty.trim();
      const udharDesc =
        description.trim() ||
        (udharSubMode === 'taken'
          ? `Loan from ${cleanParty}`
          : udharSubMode === 'credit'
            ? `Udhar Bill — ${cleanParty} (${category})`
            : `Udhar Return to ${cleanParty}`);

      if (udharSubMode === 'taken') {
        onSaveEntry(
          {
            Date: entryDate,
            Type: 'Cash In',
            Category: LOAN_TAKEN_CATEGORY,
            Sub_Category: '',
            Description: udharDesc,
            Amount: roundedAmount,
            Account: account,
            From_Account: cleanParty,
            To_Account: '',
            Payment_Mode: paymentMode,
          },
          editingEntry?.id
        );
      } else if (udharSubMode === 'credit') {
        onSaveEntry(
          {
            Date: entryDate,
            Type: 'Udhar',
            Category: category,
            Sub_Category: subCategory.trim(),
            Description: udharDesc,
            Amount: roundedAmount,
            Account: '',
            From_Account: cleanParty,
            To_Account: 'Credit Bill',
            Payment_Mode: paymentMode,
          },
          editingEntry?.id
        );
      } else if (isPartnerExpense && paidFromOwnPocket) {
        onSaveEntry([
          {
            Date: entryDate,
            Type: 'Cash In',
            Category: PARTNER_INVESTMENT_CATEGORY,
            Sub_Category: '',
            Description: `Direct Udhar Payment by ${account} to ${cleanParty}`,
            Amount: roundedAmount,
            Account: account,
            From_Account: account,
            To_Account: '',
            Payment_Mode: paymentMode,
          },
          {
            Date: entryDate,
            Type: 'Expense',
            Category: LOAN_REPAID_CATEGORY,
            Sub_Category: '',
            Description: udharDesc,
            Amount: roundedAmount,
            Account: account,
            From_Account: '',
            To_Account: cleanParty,
            Payment_Mode: paymentMode,
          },
        ]);
      } else {
        onSaveEntry(
          {
            Date: entryDate,
            Type: 'Expense',
            Category: LOAN_REPAID_CATEGORY,
            Sub_Category: '',
            Description: udharDesc,
            Amount: roundedAmount,
            Account: account,
            From_Account: '',
            To_Account: cleanParty,
            Payment_Mode: paymentMode,
          },
          editingEntry?.id
        );
      }

      if (!editingEntry) {
        setAmount('');
        setDescription('');
        setSubCategory('');
        setUdharParty('');
        setPaidFromOwnPocket(false);
        setSavedNotice(
          udharSubMode === 'taken'
            ? `Saved! ${cleanParty} से उधार/लोन दर्ज हो गया`
            : udharSubMode === 'credit'
              ? `Saved! ${cleanParty} का बकाया बिल दर्ज हो गया`
              : `Saved! ${cleanParty} की उधार वापसी दर्ज हो गई`
        );
        setTimeout(() => setSavedNotice(''), 3500);
      }
      return;
    }

    const resolvedAccount =
      entryType === 'Transfer'
        ? ''
        : isPartnerInvestment
          ? depositAccount === 'SELF'
            ? partnerName
            : depositAccount
          : account;

    const resolvedFromAccount =
      entryType === 'Transfer'
        ? fromAccount
        : isPartnerInvestment
          ? partnerName
          : '';

    const resolvedSubCategory =
      entryType === 'Transfer' || isPartnerInvestment ? '' : subCategory.trim();

    const cleanDescription =
      description.trim() ||
      (entryType === 'Transfer'
        ? `${fromAccount} to ${toAccount}`
        : isPartnerInvestment
          ? `Partner Investment — ${partnerName}`
          : resolvedSubCategory || category);

    if (isPartnerExpense && paidFromOwnPocket) {
      onSaveEntry([
        {
          Date: entryDate,
          Type: 'Cash In',
          Category: PARTNER_INVESTMENT_CATEGORY,
          Sub_Category: '',
          Description: `Direct Expense by ${account} — ${cleanDescription}`,
          Amount: roundedAmount,
          Account: account,
          From_Account: account,
          To_Account: '',
          Payment_Mode: paymentMode,
        },
        {
          Date: entryDate,
          Type: 'Expense',
          Category: category,
          Sub_Category: resolvedSubCategory,
          Description: cleanDescription,
          Amount: roundedAmount,
          Account: account,
          From_Account: '',
          To_Account: '',
          Payment_Mode: paymentMode,
        },
      ]);

      setAmount('');
      setDescription('');
      setSubCategory('');
      setPaidFromOwnPocket(false);
      setSavedNotice(
        `Saved! ${account} का खर्च व Partner Investment दोनों सेव हो गए`
      );
      setTimeout(() => setSavedNotice(''), 3500);
      return;
    }

    onSaveEntry(
      {
        Date: entryDate,
        Type: entryType,
        Category: entryType === 'Transfer' ? TRANSFER_CATEGORY : category,
        Sub_Category: resolvedSubCategory,
        Description: cleanDescription,
        Amount: roundedAmount,
        Account: resolvedAccount,
        From_Account: resolvedFromAccount,
        To_Account: entryType === 'Transfer' ? toAccount : '',
        Payment_Mode: paymentMode,
      },
      editingEntry?.id
    );

    if (!editingEntry) {
      setAmount('');
      setDescription('');
      setSubCategory('');
      setPaidFromOwnPocket(false);
      setSavedNotice('Entry saved! एंट्री सफलतापूर्वक सेव हो गई');
      setTimeout(() => setSavedNotice(''), 3000);
    }
  };

  const availableCategories = CATEGORIES.filter((cat) =>
    entryType === 'Udhar'
      ? cat.forTypes.includes('Expense') && cat.en !== LOAN_REPAID_CATEGORY
      : cat.forTypes.includes(entryType)
  );
  const showCategorySection =
    entryType === 'Cash In' ||
    entryType === 'Expense' ||
    (entryType === 'Udhar' && udharSubMode === 'credit');
  const showSubCategorySection =
    showCategorySection &&
    !isPartnerInvestment &&
    category !== LOAN_TAKEN_CATEGORY &&
    category !== LOAN_REPAID_CATEGORY;

  const presetSubCategories: SubCategoryOption[] = SUB_CATEGORIES[category] || [];
  const customSubList: SubCategoryOption[] = (customSubCategories[category] || [])
    .filter(
      (customName) =>
        !presetSubCategories.some(
          (p) => p.en.toLowerCase() === customName.toLowerCase()
        )
    )
    .map((customName) => ({
      id: customName,
      en: customName,
      hi: 'कस्टम सब-कैटेगरी',
    }));
  const availableSubCategories: SubCategoryOption[] = [
    ...presetSubCategories,
    ...customSubList,
  ];

  const suggestions =
    entryType === 'Transfer'
      ? QUICK_DESCRIPTIONS['Transfer'] || []
      : entryType === 'Udhar'
        ? udharSubMode === 'taken'
          ? CATEGORY_QUICK_DESCRIPTIONS[LOAN_TAKEN_CATEGORY] || []
          : udharSubMode === 'repaid'
            ? CATEGORY_QUICK_DESCRIPTIONS[LOAN_REPAID_CATEGORY] || []
            : CATEGORY_QUICK_DESCRIPTIONS[category] || QUICK_DESCRIPTIONS['Udhar'] || []
        : CATEGORY_QUICK_DESCRIPTIONS[category] ||
          QUICK_DESCRIPTIONS[entryType] ||
          [];

  return (
    <section
      id="quick-entry"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 scroll-mt-20"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {editingEntry ? 'Edit Entry · एंट्री सुधारें' : 'Quick Entry · नई एंट्री जोड़ें'}
          </h2>
          <p className="text-xs text-slate-500">
            Fast bilingual entry for daily school records
          </p>
        </div>
        {editingEntry && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        )}
      </div>

      {/* Instant Confirmation Banner */}
      {savedNotice && (
        <div
          role="status"
          className="mb-4 px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-sm font-medium"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 1. Entry Type Big Buttons */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Entry Type · प्रकार चुनें
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleTypeChange('Cash In')}
              className={`min-h-[54px] px-2 py-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                entryType === 'Cash In'
                  ? 'bg-emerald-700 border-emerald-700 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold whitespace-nowrap">
                <ArrowDownLeft className="w-4 h-4 shrink-0" />
                Cash In
              </span>
              <span
                className={`text-[11px] ${
                  entryType === 'Cash In' ? 'text-emerald-100' : 'text-slate-500'
                }`}
              >
                आमद
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange('Expense')}
              className={`min-h-[54px] px-2 py-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                entryType === 'Expense'
                  ? 'bg-rose-700 border-rose-700 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold whitespace-nowrap">
                <ArrowUpRight className="w-4 h-4 shrink-0" />
                Expense
              </span>
              <span
                className={`text-[11px] ${
                  entryType === 'Expense' ? 'text-rose-100' : 'text-slate-500'
                }`}
              >
                खर्च
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange('Transfer')}
              className={`min-h-[54px] px-2 py-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                entryType === 'Transfer'
                  ? 'bg-blue-700 border-blue-700 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold whitespace-nowrap">
                <ArrowLeftRight className="w-4 h-4 shrink-0" />
                Transfer
              </span>
              <span
                className={`text-[11px] ${
                  entryType === 'Transfer' ? 'text-blue-100' : 'text-slate-500'
                }`}
              >
                लेन-देन
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange('Udhar')}
              className={`min-h-[54px] px-2 py-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                entryType === 'Udhar'
                  ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold whitespace-nowrap">
                <HandCoins className="w-4 h-4 shrink-0" />
                Udhar / Loan
              </span>
              <span
                className={`text-[11px] ${
                  entryType === 'Udhar' ? 'text-amber-100' : 'text-slate-500'
                }`}
              >
                उधार / लोन
              </span>
            </button>
          </div>
        </div>

        {/* 2. Date & Amount Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="entry-date"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Date · तारीख
            </label>
            <input
              id="entry-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
              required
            />
          </div>

          <div>
            <label
              htmlFor="entry-amount"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Amount (₹) · रकम
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-500">
                ₹
              </span>
              <input
                id="entry-amount"
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full min-h-[48px] pl-8 pr-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-xl font-bold font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
                required
              />
            </div>
          </div>
        </div>

        {/* 3. Udhar Sub-Mode + Party Picker (When Entry Type === 'Udhar') */}
        {entryType === 'Udhar' && (
          <div className="space-y-3 bg-amber-50/70 border border-amber-200 rounded-xl p-3.5">
            <div>
              <label className="block text-xs font-semibold text-amber-950 mb-1.5">
                Udhar / Loan Type · उधार का प्रकार चुनें
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  {
                    id: 'taken' as UdharSubMode,
                    title: 'Cash Loan Liya',
                    sub: 'नकद / बैंक उधार लिया',
                  },
                  {
                    id: 'credit' as UdharSubMode,
                    title: 'Udhar Bill (Credit)',
                    sub: 'दुकान / मिस्त्री बाकी बिल',
                  },
                  {
                    id: 'repaid' as UdharSubMode,
                    title: 'Udhar Wapas Kiya',
                    sub: 'लोन / बिल वापस चुकाया',
                  },
                ].map((opt) => {
                  const active = udharSubMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setUdharSubMode(opt.id);
                        if (opt.id !== 'repaid') {
                          setPaidFromOwnPocket(false);
                        }
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-700 border-amber-700 text-white'
                          : 'bg-white border-amber-200 text-slate-800 hover:bg-amber-50'
                      }`}
                    >
                      <div className="text-xs font-bold leading-tight">{opt.title}</div>
                      <div
                        className={`text-[11px] mt-0.5 leading-tight ${
                          active ? 'text-amber-100' : 'text-slate-500'
                        }`}
                      >
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="udhar-party"
                className="block text-xs font-semibold text-amber-950 mb-1.5"
              >
                {udharSubMode === 'taken'
                  ? 'Lender Name · किससे उधार / लोन लिया'
                  : udharSubMode === 'credit'
                    ? 'Shop / Mistri / Party Name · किसका उधार बिल बाकी है'
                    : 'Paid To Party · किसका उधार वापस किया'}
              </label>
              <input
                id="udhar-party"
                type="text"
                placeholder="e.g., Asif Bhai, Raju Cement Shop, Bank Loan..."
                value={udharParty}
                onChange={(e) => setUdharParty(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-amber-300 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
              {udharParties.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {udharParties.map((p) => (
                    <button
                      key={p.party}
                      type="button"
                      onClick={() => {
                        setUdharParty(p.party);
                        if (udharSubMode === 'repaid' && p.remaining > 0 && !amount) {
                          setAmount(String(Math.round(p.remaining)));
                        }
                      }}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        udharParty.trim() === p.party
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-amber-200 text-slate-800 hover:bg-amber-100/70'
                      }`}
                    >
                      {p.party}
                      {p.remaining > 0 ? ` (${formatINR(p.remaining)} बाकी)` : ''}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3B. Category & Sub-Category Selection (Cash In, Expense, or Udhar Credit Bill) */}
        {showCategorySection && (
          <div className="space-y-3">
            <div>
              <label
                htmlFor="entry-category"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {entryType === 'Udhar'
                  ? 'Bill Category · किस काम/सामान का उधार बिल है'
                  : 'Category · मद / कैटेगरी'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {availableCategories.map((cat) => {
                  const active = category === cat.en;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.en)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-semibold leading-tight">
                        {cat.shortEn}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                        {cat.hi}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {showSubCategorySection && (
              <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Sub-Category · सब-कैटेगरी{' '}
                    <span className="font-normal text-slate-500">(Optional)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddSubCat((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer py-0.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Sub-Category</span>
                  </button>
                </div>

                {showAddSubCat && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`New sub-category for ${category}...`}
                      value={newSubCatName}
                      onChange={(e) => setNewSubCatName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCreateSubCategory();
                        }
                      }}
                      className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                    <button
                      type="button"
                      onClick={handleCreateSubCategory}
                      className="min-h-[40px] px-3.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>
                )}

                {availableSubCategories.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {availableSubCategories.map((sub) => {
                      const active = subCategory === sub.en;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() =>
                            setSubCategory((prev) => (prev === sub.en ? '' : sub.en))
                          }
                          className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div className="text-xs font-semibold leading-tight">
                            {sub.en}
                          </div>
                          <div
                            className={`text-[11px] leading-tight mt-0.5 ${
                              active ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {sub.hi}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. Account / Person OR Partner Investment OR Transfer */}
        {entryType === 'Transfer' ? (
          <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Transfer / Settlement · आपसी जमा / लेन-देन
              </span>
              <button
                type="button"
                onClick={() => setShowAddAccount((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Person</span>
              </button>
            </div>

            {showAddAccount && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Enter new person/account name..."
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  className="flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  type="button"
                  onClick={handleCreateAccount}
                  className="min-h-[42px] px-4 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="from-account"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  From Account · किसके पास से
                </label>
                <select
                  id="from-account"
                  value={fromAccount}
                  onChange={(e) => setFromAccount(e.target.value)}
                  className="w-full min-h-[46px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {accounts.map((acc) => (
                    <option key={acc} value={acc}>
                      {acc} ({getAccountHindi(acc)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="to-account"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  To Account · किसके पास गया
                </label>
                <select
                  id="to-account"
                  value={toAccount}
                  onChange={(e) => setToAccount(e.target.value)}
                  className="w-full min-h-[46px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {accounts.map((acc) => (
                    <option key={acc} value={acc}>
                      {acc} ({getAccountHindi(acc)})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ) : isPartnerInvestment ? (
          <div className="space-y-3 bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-950">
                Invested By Partner · किस पार्टनर ने पैसा लगाया
              </span>
              <button
                type="button"
                onClick={() => setShowAddAccount((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Partner</span>
              </button>
            </div>

            {showAddAccount && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Enter new partner name..."
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  className="flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  type="button"
                  onClick={handleCreateAccount}
                  className="min-h-[42px] px-4 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {personAccounts.map((partner) => {
                const active = partnerName === partner;
                return (
                  <button
                    key={partner}
                    type="button"
                    onClick={() => setPartnerName(partner)}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-800 border-emerald-800 text-white'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-semibold truncate">
                      {partner}
                    </div>
                    <div
                      className={`text-[11px] truncate ${
                        active ? 'text-emerald-100' : 'text-slate-500'
                      }`}
                    >
                      {getAccountHindi(partner)}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-1">
              <label className="block text-xs font-semibold text-emerald-950 mb-1.5">
                Deposited In · पैसा कहाँ जमा हुआ
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'Online / Bank', label: 'Online / Bank', sub: 'बैंक खाता' },
                  { id: 'School Cash', label: 'School Cash', sub: 'स्कूल नकद' },
                  { id: 'SELF', label: 'Self / Direct', sub: 'खुद के पास' },
                ].map((opt) => {
                  const active = depositAccount === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectDepositAccount(opt.id)}
                      className={`min-h-[44px] px-2 py-1.5 rounded-xl border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{opt.label}</div>
                      <div
                        className={`text-[10px] truncate ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : entryType === 'Udhar' && udharSubMode === 'credit' ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 leading-relaxed">
            <strong className="text-slate-900">No cash paid yet · अभी पैसे नहीं दिए:</strong>{' '}
            यह रकम अभी School Cash, Bank या किसी पार्टनर के बैलेंस से नहीं घटेगी — केवल{' '}
            <strong>{udharParty.trim() || 'इस पार्टी'}</strong> के उधार खाते में जुड़ेगी। जब आप पैसे चुकाएं, तब <strong>Udhar Wapas Kiya</strong> से भुगतान दर्ज करें।
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                {entryType === 'Cash In' ||
                (entryType === 'Udhar' && udharSubMode === 'taken')
                  ? 'Received In Account / Person · पैसा किसके पास आया'
                  : 'Paid From Account / Person · पैसा किसके पास से गया'}
              </label>
              <button
                type="button"
                onClick={() => setShowAddAccount((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer py-0.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Person</span>
              </button>
            </div>

            {showAddAccount && (
              <div className="mb-2.5 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Enter new person/account name..."
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  className="flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  type="button"
                  onClick={handleCreateAccount}
                  className="min-h-[42px] px-4 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {accounts.map((acc) => {
                const active = account === acc;
                return (
                  <button
                    key={acc}
                    type="button"
                    onClick={() => handleSelectAccount(acc)}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-semibold truncate">
                      {acc}
                    </div>
                    <div
                      className={`text-[11px] truncate ${
                        active ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {getAccountHindi(acc)}
                    </div>
                  </button>
                );
              })}
            </div>

            {isPartnerExpense && (
              <label
                className={`mt-3 flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer select-none ${
                  paidFromOwnPocket
                    ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                    : 'bg-amber-50/70 border-amber-200 text-slate-800 hover:bg-amber-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={paidFromOwnPocket}
                  onChange={(e) => setPaidFromOwnPocket(e.target.checked)}
                  className="mt-0.5 w-5 h-5 rounded border-slate-400 text-emerald-700 focus:ring-emerald-700 shrink-0 cursor-pointer"
                />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold leading-snug">
                    Paid from own pocket · पार्टनर ने अपनी जेब से खर्च किया
                  </div>
                  <p className="text-[11px] leading-snug mt-1 text-slate-600">
                    {paidFromOwnPocket
                      ? `${account} के नाम ${amount && Number(amount) > 0 ? `₹${Number(amount).toLocaleString('en-IN')}` : 'यह रकम'} Partner Investment (%) में भी जुड़ जाएगी और Expense भी सेव होगा (बैलेंस बराबर रहेगा)।`
                      : `अगर ${account} के पास पहले से स्कूल का पैसा रखा है, तो इसे बंद रखें — खर्च सीधे उनके बैलेंस से घटेगा।`}
                  </p>
                </div>
              </label>
            )}
          </div>
        )}

        {/* 5. Description / Name */}
        <div>
          <label
            htmlFor="entry-description"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Description / Name · विवरण / नाम
          </label>
          <input
            id="entry-description"
            type="text"
            placeholder="e.g., Danish Mistri, Salman Flex, ACP Behat..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
          />
          {suggestions.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {suggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDescription(item)}
                  className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 6. Payment Mode */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Payment Mode · भुगतान का माध्यम
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['Cash', 'Online'] as PaymentMode[]).map((mode) => {
              const active = paymentMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMode(mode)}
                  className={`min-h-[46px] px-4 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {mode === 'Cash' ? 'Cash · नकद' : 'Online · ऑनलाइन / UPI'}
                </button>
              );
            })}
          </div>
        </div>

        {/* 7. Big Save Entry CTA */}
        <button
          type="submit"
          className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white text-base font-bold transition-all shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          {editingEntry
            ? 'Update Entry · एंट्री अपडेट करें'
            : 'Save Entry · एंट्री सेव करें'}
        </button>
      </form>
    </section>
  );
}
