import React, { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_QUICK_DESCRIPTIONS,
  PARTNER_INVESTMENT_CATEGORY,
  QUICK_DESCRIPTIONS,
  TRANSFER_CATEGORY,
} from '../data/constants';
import { EntryType, FinanceEntry, PaymentMode } from '../types/finance';
import { getAccountHindi, getTodayISO } from '../utils/finance';

interface QuickEntryFormProps {
  accounts: string[];
  onAddAccount: (newName: string) => void;
  onSaveEntry: (
    data: Omit<FinanceEntry, 'id' | 'Created_At' | 'syncStatus'>,
    editingId?: string
  ) => void;
  editingEntry: FinanceEntry | null;
  onCancelEdit: () => void;
}

export function QuickEntryForm({
  accounts,
  onAddAccount,
  onSaveEntry,
  editingEntry,
  onCancelEdit,
}: QuickEntryFormProps) {
  const personAccounts = accounts.filter(
    (a) => a !== 'School Cash' && a !== 'Online / Bank'
  );

  const [entryType, setEntryType] = useState<EntryType>('Expense');
  const [date, setDate] = useState<string>(getTodayISO());
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>(CATEGORIES[0].en);
  const [description, setDescription] = useState<string>('');
  const [account, setAccount] = useState<string>('School Cash');
  const [partnerName, setPartnerName] = useState<string>(
    personAccounts[0] || 'Salik'
  );
  const [depositAccount, setDepositAccount] = useState<string>('Online / Bank');
  const [fromAccount, setFromAccount] = useState<string>('Online / Bank');
  const [toAccount, setToAccount] = useState<string>('Salik');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Cash');

  const [showAddAccount, setShowAddAccount] = useState(false);
  const [newAccountName, setNewAccountName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const isPartnerInvestment =
    entryType === 'Cash In' && category === PARTNER_INVESTMENT_CATEGORY;

  useEffect(() => {
    if (editingEntry) {
      setEntryType(editingEntry.Type);
      setDate(editingEntry.Date);
      setAmount(String(editingEntry.Amount));
      setCategory(editingEntry.Category || CATEGORIES[0].en);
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
      setErrorMsg('');
    }
  }, [editingEntry, accounts]);

  const handleTypeChange = (type: EntryType) => {
    setEntryType(type);
    setErrorMsg('');
    if (type === 'Cash In') {
      const cashInValid = CATEGORIES.some(
        (c) => c.en === category && c.forTypes.includes('Cash In')
      );
      if (!cashInValid) {
        setCategory('Admission & Tuition Fees');
      }
    } else if (type === 'Expense') {
      const expenseValid = CATEGORIES.some(
        (c) => c.en === category && c.forTypes.includes('Expense')
      );
      if (!expenseValid) {
        setCategory(CATEGORIES[0].en);
      }
    }
  };

  const handleSelectCategory = (catEn: string) => {
    setCategory(catEn);
    if (catEn === PARTNER_INVESTMENT_CATEGORY) {
      setPaymentMode(depositAccount === 'School Cash' ? 'Cash' : 'Online');
    }
  };

  const handleSelectAccount = (accName: string) => {
    setAccount(accName);
    if (accName === 'Online / Bank') {
      setPaymentMode('Online');
    } else if (accName === 'School Cash') {
      setPaymentMode('Cash');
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

    const cleanDescription =
      description.trim() ||
      (entryType === 'Transfer'
        ? `${fromAccount} to ${toAccount}`
        : isPartnerInvestment
          ? `Partner Investment — ${partnerName}`
          : category);

    onSaveEntry(
      {
        Date: date || getTodayISO(),
        Type: entryType,
        Category: entryType === 'Transfer' ? TRANSFER_CATEGORY : category,
        Description: cleanDescription,
        Amount: Math.round(parsedAmount),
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
      setSavedNotice('Entry saved! एंट्री सफलतापूर्वक सेव हो गई');
      setTimeout(() => setSavedNotice(''), 3000);
    }
  };

  const availableCategories = CATEGORIES.filter((cat) =>
    cat.forTypes.includes(entryType)
  );
  const suggestions =
    entryType === 'Transfer'
      ? QUICK_DESCRIPTIONS['Transfer'] || []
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
          <div className="grid grid-cols-3 gap-2">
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

        {/* 3. Category Selection (for Cash In & Expense) */}
        {entryType !== 'Transfer' && (
          <div>
            <label
              htmlFor="entry-category"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Category · मद / कैटेगरी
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
        ) : (
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                {entryType === 'Cash In'
                  ? 'Received In Account / Person · किसके पास आया'
                  : 'Paid From Account / Person · किसके पास से गया'}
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
