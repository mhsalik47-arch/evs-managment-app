import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  HandCoins,
  Plus,
  Search,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_QUICK_DESCRIPTIONS,
  DIRECT_SETTLEMENT_ACCOUNT,
  LOAN_REPAID_CATEGORY,
  LOAN_TAKEN_CATEGORY,
  PARTNER_INVESTMENT_CATEGORY,
  PARTNER_WITHDRAWAL_CATEGORY,
  QUICK_DESCRIPTIONS,
  SUB_CATEGORIES,
  TRANSFER_CATEGORY,
} from '../data/constants';
import {
  CategoryOption,
  EntryType,
  FinanceEntry,
  PartnerActionPrefill,
  PaymentMode,
  SubCategoryOption,
  UdharPartySummary,
  UdharRepayPrefill,
} from '../types/finance';
import {
  formatINR,
  getAccountHindi,
  getCategoryHindi,
  getTodayISO,
  suggestCategoryFromDescription,
} from '../utils/finance';

type UdharSubMode = 'taken' | 'credit' | 'repaid';

interface QuickEntryFormProps {
  entries: FinanceEntry[];
  accounts: string[];
  customCategories: CategoryOption[];
  hiddenCategories: string[];
  customSubCategories: Record<string, string[]>;
  hiddenSubCategories: Record<string, string[]>;
  udharParties: UdharPartySummary[];
  repayPrefill: UdharRepayPrefill | null;
  partnerPrefill: PartnerActionPrefill | null;
  onAddAccount: (newName: string) => void;
  onAddSubCategory: (category: string, newSub: string) => void;
  onOpenManageLists: () => void;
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
  entries,
  accounts,
  customCategories,
  hiddenCategories,
  customSubCategories,
  hiddenSubCategories,
  udharParties,
  repayPrefill,
  partnerPrefill,
  onAddAccount,
  onAddSubCategory,
  onOpenManageLists,
  onSaveEntry,
  editingEntry,
  onCancelEdit,
}: QuickEntryFormProps) {
  const personAccounts = accounts.filter(
    (a) =>
      a !== 'School Cash' &&
      a !== 'Online / Bank' &&
      a !== DIRECT_SETTLEMENT_ACCOUNT
  );

  const [entryType, setEntryType] = useState<EntryType>('Expense');
  const [udharSubMode, setUdharSubMode] = useState<UdharSubMode>('taken');
  const [udharParty, setUdharParty] = useState<string>('');
  const [date, setDate] = useState<string>(getTodayISO());
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [categoryPickerOpen, setCategoryPickerOpen] = useState<boolean>(true);
  const [categorySearch, setCategorySearch] = useState<string>('');
  const [subCategory, setSubCategory] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [billNo, setBillNo] = useState<string>('');
  const [showBillField, setShowBillField] = useState<boolean>(false);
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
  const [duplicateWarning, setDuplicateWarning] = useState<FinanceEntry | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const isPartnerInvestment =
    entryType === 'Cash In' && category === PARTNER_INVESTMENT_CATEGORY;
  const isPartnerWithdrawal =
    entryType === 'Expense' && category === PARTNER_WITHDRAWAL_CATEGORY;
  const isPartnerCapitalFlow = isPartnerInvestment || isPartnerWithdrawal;
  const isPartnerExpense =
    !editingEntry &&
    !isPartnerWithdrawal &&
    (entryType === 'Expense' ||
      (entryType === 'Udhar' && udharSubMode === 'repaid')) &&
    account !== 'School Cash' &&
    account !== 'Online / Bank';

  const lastAppliedRepayNonceRef = useRef<number>(0);
  const lastAppliedPartnerNonceRef = useRef<number>(0);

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
      setDuplicateWarning(null);
      setErrorMsg('');
    }
  }, [repayPrefill, editingEntry]);

  useEffect(() => {
    if (
      partnerPrefill &&
      !editingEntry &&
      partnerPrefill.nonce !== lastAppliedPartnerNonceRef.current
    ) {
      lastAppliedPartnerNonceRef.current = partnerPrefill.nonce;
      if (partnerPrefill.mode === 'invest') {
        setEntryType('Cash In');
        setCategory(PARTNER_INVESTMENT_CATEGORY);
        setDescription(`Partner Investment — ${partnerPrefill.partner}`);
      } else {
        setEntryType('Expense');
        setCategory(PARTNER_WITHDRAWAL_CATEGORY);
        setDescription(`Partner Capital Withdrawal — ${partnerPrefill.partner}`);
      }
      setCategoryPickerOpen(false);
      setCategorySearch('');
      setPartnerName(partnerPrefill.partner || personAccounts[0] || 'Salik');
      setDepositAccount('Online / Bank');
      setPaymentMode('Online');
      setAmount(partnerPrefill.amount > 0 ? String(Math.round(partnerPrefill.amount)) : '');
      setSubCategory('');
      setPaidFromOwnPocket(false);
      setDuplicateWarning(null);
      setErrorMsg('');
    }
  }, [partnerPrefill, editingEntry, personAccounts]);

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
        setCategory(editingEntry.Category || '');
      } else if (isLoanTakenEdit) {
        setEntryType('Udhar');
        setUdharSubMode('taken');
        setUdharParty(editingEntry.From_Account || '');
        setCategory(LOAN_TAKEN_CATEGORY);
      } else if (isLoanRepaidEdit) {
        setEntryType('Udhar');
        setUdharSubMode('repaid');
        setUdharParty(editingEntry.To_Account || '');
        setCategory(LOAN_REPAID_CATEGORY);
      } else {
        setEntryType(editingEntry.Type);
        setCategory(editingEntry.Category || '');
      }

      setCategoryPickerOpen(!editingEntry.Category);
      setCategorySearch('');
      setDate(editingEntry.Date);
      setAmount(String(editingEntry.Amount));
      setSubCategory(editingEntry.Sub_Category || '');
      setDescription(editingEntry.Description);
      setBillNo(editingEntry.Bill_No || '');
      setShowBillField(Boolean(editingEntry.Bill_No));
      setAccount(editingEntry.Account || accounts[0] || 'School Cash');
      if (
        (editingEntry.Type === 'Cash In' &&
          editingEntry.Category === PARTNER_INVESTMENT_CATEGORY) ||
        (editingEntry.Type === 'Expense' &&
          editingEntry.Category === PARTNER_WITHDRAWAL_CATEGORY)
      ) {
        const pName =
          editingEntry.From_Account ||
          (editingEntry.Account !== 'School Cash' &&
          editingEntry.Account !== 'Online / Bank' &&
          editingEntry.Account !== DIRECT_SETTLEMENT_ACCOUNT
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
      setDuplicateWarning(null);
      setErrorMsg('');
    }
  }, [editingEntry, accounts]);

  const allMergedCategories = useMemo(() => {
    const map = new Map<string, CategoryOption>();
    CATEGORIES.forEach((c) => map.set(c.en, c));
    customCategories.forEach((c) => map.set(c.en, c));
    return Array.from(map.values()).filter(
      (c) => !hiddenCategories.includes(c.en)
    );
  }, [customCategories, hiddenCategories]);

  const handleTypeChange = (type: EntryType) => {
    setEntryType(type);
    setErrorMsg('');
    setDuplicateWarning(null);
    setShowAddSubCat(false);
    setCategorySearch('');

    if (type !== 'Expense' && type !== 'Udhar') {
      setPaidFromOwnPocket(false);
    }

    if (type === 'Transfer') {
      setCategory('');
      setSubCategory('');
      setCategoryPickerOpen(false);
      return;
    }

    if (type === 'Cash In') {
      const cashInValid = allMergedCategories.some(
        (c) =>
          c.en === category &&
          c.forTypes.includes('Cash In') &&
          c.en !== LOAN_TAKEN_CATEGORY
      );
      if (!cashInValid) {
        setCategory('');
        setSubCategory('');
        setCategoryPickerOpen(true);
      }
    } else if (type === 'Expense' || type === 'Udhar') {
      const expenseValid = allMergedCategories.some(
        (c) =>
          c.en === category &&
          c.forTypes.includes('Expense') &&
          c.en !== LOAN_REPAID_CATEGORY &&
          !(type === 'Udhar' && c.en === PARTNER_WITHDRAWAL_CATEGORY)
      );
      if (!expenseValid) {
        setCategory('');
        setSubCategory('');
        setCategoryPickerOpen(true);
      }
    }
  };

  const handleSelectCategory = (catEn: string) => {
    setDuplicateWarning(null);
    setErrorMsg('');
    if (catEn === LOAN_TAKEN_CATEGORY) {
      setEntryType('Udhar');
      setUdharSubMode('taken');
      setCategory('');
      setSubCategory('');
      setCategoryPickerOpen(false);
      return;
    }
    if (catEn === LOAN_REPAID_CATEGORY) {
      setEntryType('Udhar');
      setUdharSubMode('repaid');
      setCategory('');
      setSubCategory('');
      setCategoryPickerOpen(false);
      return;
    }
    if (catEn !== category) {
      setSubCategory('');
      setShowAddSubCat(false);
    }
    setCategory(catEn);
    setCategoryPickerOpen(false);
    setCategorySearch('');
    if (
      catEn === PARTNER_INVESTMENT_CATEGORY ||
      catEn === PARTNER_WITHDRAWAL_CATEGORY
    ) {
      setSubCategory('');
      setPaidFromOwnPocket(false);
      setPaymentMode(depositAccount === 'School Cash' ? 'Cash' : 'Online');
    }
  };

  const handleCreateSubCategory = () => {
    const trimmed = newSubCatName.trim();
    if (!trimmed || !category) return;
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
    } else if (isPartnerCapitalFlow) {
      setPartnerName(trimmed);
    } else {
      setAccount(trimmed);
    }
    setNewAccountName('');
    setShowAddAccount(false);
  };

  const showCategorySection =
    entryType === 'Cash In' ||
    entryType === 'Expense' ||
    (entryType === 'Udhar' && udharSubMode === 'credit');

  const submitEntryInternal = (ignoreDuplicate: boolean) => {
    setErrorMsg('');

    const parsedAmount = Number(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setErrorMsg('Please enter a valid amount (कृपया सही रकम दर्ज करें)');
      return;
    }

    if (showCategorySection && !category) {
      setCategoryPickerOpen(true);
      setErrorMsg('Please select a category first (कृपया पहले कैटेगरी चुनें)');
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

    if (isPartnerCapitalFlow && !partnerName.trim()) {
      setErrorMsg('Please select partner name (पार्टनर चुनें)');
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
    const cleanBillNo = billNo.trim();

    if (!editingEntry && !ignoreDuplicate) {
      const targetTypeForCheck: EntryType =
        entryType === 'Udhar'
          ? udharSubMode === 'taken'
            ? 'Cash In'
            : udharSubMode === 'repaid'
              ? 'Expense'
              : 'Udhar'
          : entryType;
      const targetCategoryForCheck =
        entryType === 'Transfer'
          ? TRANSFER_CATEGORY
          : entryType === 'Udhar' && udharSubMode === 'taken'
            ? LOAN_TAKEN_CATEGORY
            : entryType === 'Udhar' && udharSubMode === 'repaid'
              ? LOAN_REPAID_CATEGORY
              : category;

      const cleanDescLower = description.trim().toLowerCase();
      const potentialDuplicate = entries.find((existing) => {
        if (existing.Date !== entryDate) return false;
        if (Math.round(existing.Amount) !== roundedAmount) return false;
        if (existing.Type !== targetTypeForCheck) return false;
        if (
          cleanDescLower &&
          existing.Description.trim().toLowerCase() === cleanDescLower
        ) {
          return true;
        }
        return !cleanDescLower && existing.Category === targetCategoryForCheck;
      });
      if (potentialDuplicate) {
        setDuplicateWarning(potentialDuplicate);
        return;
      }
    }
    setDuplicateWarning(null);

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
            Bill_No: cleanBillNo,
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
            Bill_No: cleanBillNo,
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
            Bill_No: cleanBillNo,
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
            Bill_No: cleanBillNo,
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
            Bill_No: cleanBillNo,
          },
          editingEntry?.id
        );
      }

      if (!editingEntry) {
        setAmount('');
        setDescription('');
        setBillNo('');
        setShowBillField(false);
        setCategory('');
        setCategoryPickerOpen(true);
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
          : isPartnerWithdrawal
            ? depositAccount === 'SELF'
              ? DIRECT_SETTLEMENT_ACCOUNT
              : depositAccount
            : account;

    const resolvedFromAccount =
      entryType === 'Transfer'
        ? fromAccount
        : isPartnerCapitalFlow
          ? partnerName
          : '';

    let resolvedSubCategory =
      entryType === 'Transfer' || isPartnerCapitalFlow ? '' : subCategory.trim();

    if (
      !editingEntry &&
      !resolvedSubCategory &&
      showCategorySection &&
      category &&
      !isPartnerCapitalFlow &&
      category !== LOAN_TAKEN_CATEGORY &&
      category !== LOAN_REPAID_CATEGORY &&
      description.trim()
    ) {
      const autoMatched = suggestCategoryFromDescription(
        description,
        entryType,
        availableCategories
      );
      if (
        autoMatched &&
        autoMatched.category === category &&
        autoMatched.subCategory &&
        !(hiddenSubCategories[category] || []).includes(autoMatched.subCategory)
      ) {
        resolvedSubCategory = autoMatched.subCategory;
      }
    }

    const cleanDescription =
      description.trim() ||
      (entryType === 'Transfer'
        ? `${fromAccount} to ${toAccount}`
        : isPartnerInvestment
          ? `Partner Investment — ${partnerName}`
          : isPartnerWithdrawal
            ? `Partner Withdrawal — ${partnerName}`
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
          Bill_No: cleanBillNo,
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
          Bill_No: cleanBillNo,
        },
      ]);

      setAmount('');
      setDescription('');
      setBillNo('');
      setShowBillField(false);
      setCategory('');
      setCategoryPickerOpen(true);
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
        Bill_No: cleanBillNo,
      },
      editingEntry?.id
    );

    if (!editingEntry) {
      setAmount('');
      setDescription('');
      setBillNo('');
      setShowBillField(false);
      setCategory('');
      setCategoryPickerOpen(true);
      setSubCategory('');
      setPaidFromOwnPocket(false);
      setSavedNotice('Entry saved! एंट्री सफलतापूर्वक सेव हो गई');
      setTimeout(() => setSavedNotice(''), 3000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitEntryInternal(false);
  };

  const availableCategories = allMergedCategories.filter((cat) =>
    entryType === 'Udhar'
      ? cat.forTypes.includes('Expense') &&
        cat.en !== LOAN_REPAID_CATEGORY &&
        cat.en !== PARTNER_WITHDRAWAL_CATEGORY
      : cat.forTypes.includes(entryType)
  );

  const visibleCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return availableCategories;
    return availableCategories.filter(
      (c) =>
        c.en.toLowerCase().includes(q) ||
        c.shortEn.toLowerCase().includes(q) ||
        c.hi.toLowerCase().includes(q) ||
        c.shortHi.toLowerCase().includes(q)
    );
  }, [availableCategories, categorySearch]);

  const selectedCategoryObj = availableCategories.find(
    (c) => c.en === category
  );

  const showSubCategorySection =
    showCategorySection &&
    Boolean(category) &&
    !isPartnerCapitalFlow &&
    category !== LOAN_TAKEN_CATEGORY &&
    category !== LOAN_REPAID_CATEGORY;

  const hiddenForCat = hiddenSubCategories[category] || [];
  const presetSubCategories: SubCategoryOption[] = (
    SUB_CATEGORIES[category] || []
  ).filter((s) => !hiddenForCat.includes(s.en));
  const customSubList: SubCategoryOption[] = (
    customSubCategories[category] || []
  )
    .filter(
      (customName) =>
        !hiddenForCat.includes(customName) &&
        !presetSubCategories.some(
          (p) => p.en.toLowerCase() === customName.toLowerCase()
        )
    )
    .map((customName) => ({
      id: customName,
      en: customName,
      hi: 'कस्टम सब-मद',
    }));
  const availableSubCategories: SubCategoryOption[] = [
    ...presetSubCategories,
    ...customSubList,
  ];

  const smartSuggestion = useMemo(() => {
    if (
      editingEntry ||
      isPartnerCapitalFlow ||
      entryType === 'Transfer' ||
      (entryType === 'Udhar' && udharSubMode !== 'credit')
    ) {
      return null;
    }
    const found = suggestCategoryFromDescription(
      description,
      entryType,
      availableCategories
    );
    if (!found) return null;
    if (found.category === category && found.subCategory === subCategory) {
      return null;
    }
    return found;
  }, [
    description,
    entryType,
    availableCategories,
    category,
    subCategory,
    editingEntry,
    isPartnerCapitalFlow,
    udharSubMode,
  ]);

  const suggestions =
    entryType === 'Transfer'
      ? QUICK_DESCRIPTIONS['Transfer'] || []
      : entryType === 'Udhar'
        ? udharSubMode === 'taken'
          ? CATEGORY_QUICK_DESCRIPTIONS[LOAN_TAKEN_CATEGORY] || []
          : udharSubMode === 'repaid'
            ? CATEGORY_QUICK_DESCRIPTIONS[LOAN_REPAID_CATEGORY] || []
            : CATEGORY_QUICK_DESCRIPTIONS[category] || QUICK_DESCRIPTIONS['Udhar'] || []
        : category
          ? CATEGORY_QUICK_DESCRIPTIONS[category] ||
            QUICK_DESCRIPTIONS[entryType] ||
            []
          : QUICK_DESCRIPTIONS[entryType] || [];

  return (
    <section
      id="quick-entry"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 scroll-mt-20"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {editingEntry
              ? 'Edit Entry · एंट्री सुधारें'
              : 'Quick Entry · नई एंट्री जोड़ें'}
          </h2>
          <p className="text-[11px] text-slate-500">
            {entryType === 'Transfer'
              ? 'Fast account-to-account transfer'
              : entryType === 'Udhar'
                ? 'Loans, unpaid bills & repayments'
                : `Step-by-step ${entryType === 'Cash In' ? 'income' : 'expense'} entry`}
          </p>
        </div>
        {editingEntry ? (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenManageLists}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer shrink-0"
          >
            <Settings2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>Manage · मद</span>
          </button>
        )}
      </div>

      {/* Instant Confirmation Banner */}
      {savedNotice && (
        <div
          role="status"
          className="mb-3 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-3 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm font-medium"
        >
          {errorMsg}
        </div>
      )}

      {duplicateWarning && (
        <div
          role="alert"
          className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-2"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                Duplicate Entry Alert · मिलती-जुलती एंट्री पहले से मौजूद है!
              </p>
              <p className="text-amber-900 mt-0.5">
                {duplicateWarning.Date} को {formatINR(duplicateWarning.Amount)} की एंट्री &quot;{duplicateWarning.Description}&quot; पहले से सेव है। क्या फिर भी सेव करें?
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 pl-6">
            <button
              type="button"
              onClick={() => submitEntryInternal(true)}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer"
            >
              Save Anyway
            </button>
            <button
              type="button"
              onClick={() => setDuplicateWarning(null)}
              className="min-h-[34px] px-3 py-1 rounded-lg border border-amber-300 bg-white text-xs font-semibold text-amber-950 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* 1. Entry Type Compact Segmented Switch */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
          {[
            {
              id: 'Cash In' as EntryType,
              label: 'Cash In',
              hi: 'आमद',
              icon: ArrowDownLeft,
              activeClass: 'bg-emerald-700 text-white shadow-xs',
              subActive: 'text-emerald-100',
            },
            {
              id: 'Expense' as EntryType,
              label: 'Expense',
              hi: 'खर्च',
              icon: ArrowUpRight,
              activeClass: 'bg-rose-700 text-white shadow-xs',
              subActive: 'text-rose-100',
            },
            {
              id: 'Transfer' as EntryType,
              label: 'Transfer',
              hi: 'लेन-देन',
              icon: ArrowLeftRight,
              activeClass: 'bg-blue-700 text-white shadow-xs',
              subActive: 'text-blue-100',
            },
            {
              id: 'Udhar' as EntryType,
              label: 'Udhar',
              hi: 'उधार',
              icon: HandCoins,
              activeClass: 'bg-amber-600 text-white shadow-xs',
              subActive: 'text-amber-100',
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = entryType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTypeChange(tab.id)}
                className={`min-h-[44px] px-1.5 py-1.5 rounded-lg text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                  active
                    ? tab.activeClass
                    : 'text-slate-700 hover:bg-white/70 hover:text-slate-900'
                }`}
              >
                <span className="inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </span>
                <span
                  className={`text-[10px] leading-tight ${
                    active ? tab.subActive : 'text-slate-500'
                  }`}
                >
                  {tab.hi}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2. Date & Amount Compact Row */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="entry-date"
              className="block text-[11px] font-semibold text-slate-600 mb-1"
            >
              Date · तारीख
            </label>
            <input
              id="entry-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
              required
            />
          </div>

          <div>
            <label
              htmlFor="entry-amount"
              className="block text-[11px] font-semibold text-slate-600 mb-1"
            >
              Amount (₹) · रकम
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base font-bold text-slate-500">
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
                className="w-full min-h-[44px] pl-7 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-lg font-bold font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-700"
                required
              />
            </div>
          </div>
        </div>

        {/* 3. Udhar Sub-Mode + Party Picker (ONLY when Entry Type === 'Udhar') */}
        {entryType === 'Udhar' && (
          <div className="space-y-2.5 bg-amber-50/70 border border-amber-200 rounded-xl p-3">
            <div className="grid grid-cols-3 gap-1.5">
              {[
                {
                  id: 'taken' as UdharSubMode,
                  title: 'Loan Liya',
                  sub: 'नकद उधार लिया',
                },
                {
                  id: 'credit' as UdharSubMode,
                  title: 'Udhar Bill',
                  sub: 'दुकान / मिस्त्री बिल',
                },
                {
                  id: 'repaid' as UdharSubMode,
                  title: 'Wapas Kiya',
                  sub: 'वापस चुकाया',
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
                      if (opt.id === 'credit' && !category) {
                        setCategoryPickerOpen(true);
                      }
                    }}
                    className={`min-h-[42px] px-2 py-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-700 border-amber-700 text-white'
                        : 'bg-white border-amber-200 text-slate-800 hover:bg-amber-50'
                    }`}
                  >
                    <div className="text-xs font-bold leading-tight">{opt.title}</div>
                    <div
                      className={`text-[10px] leading-tight mt-0.5 ${
                        active ? 'text-amber-100' : 'text-slate-500'
                      }`}
                    >
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="udhar-party"
                className="block text-[11px] font-semibold text-amber-950 mb-1"
              >
                {udharSubMode === 'taken'
                  ? 'Lender Name · किससे उधार / लोन लिया'
                  : udharSubMode === 'credit'
                    ? 'Shop / Mistri Name · किसका उधार बिल बाकी है'
                    : 'Paid To Party · किसका उधार वापस किया'}
              </label>
              <input
                id="udhar-party"
                type="text"
                placeholder="e.g., Asif Bhai, Raju Cement Shop..."
                value={udharParty}
                onChange={(e) => setUdharParty(e.target.value)}
                className="w-full min-h-[42px] px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
              {udharParties.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                      className={`min-h-[30px] px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                        udharParty.trim() === p.party
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-amber-200 text-slate-800 hover:bg-amber-100/70'
                      }`}
                    >
                      {p.party}
                      {p.remaining > 0 ? ` (${formatINR(p.remaining)})` : ''}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3B. Progressive Category & Sub-Category Picker */}
        {showCategorySection && (
          <div className="space-y-2.5">
            {category && !categoryPickerOpen ? (
              /* Collapsed 1-Line Selected Category Bar */
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/80 border border-emerald-700/40">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-emerald-800 uppercase tracking-wide">
                    {entryType === 'Udhar'
                      ? 'Bill Category'
                      : entryType === 'Cash In'
                        ? 'Income Category'
                        : 'Expense Category'}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {selectedCategoryObj?.shortEn || category}{' '}
                    <span className="font-normal text-slate-600">
                      ({selectedCategoryObj?.shortHi || getCategoryHindi(category, customCategories)})
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCategoryPickerOpen(true)}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-50 text-xs font-semibold text-emerald-900 shrink-0 cursor-pointer"
                >
                  Change · बदलें
                </button>
              </div>
            ) : (
              /* Open Category Grid (Filtered strictly for current Entry Type) */
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800">
                    {entryType === 'Cash In'
                      ? 'Select Income Category · आमद की कैटेगरी चुनें'
                      : entryType === 'Udhar'
                        ? 'Select Bill Category · बिल की कैटेगरी चुनें'
                        : 'Select Expense Category · खर्च की कैटेगरी चुनें'}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onOpenManageLists}
                      className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
                    >
                      + Manage
                    </button>
                    {category && (
                      <button
                        type="button"
                        onClick={() => setCategoryPickerOpen(false)}
                        className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Done
                      </button>
                    )}
                  </div>
                </div>

                {availableCategories.length > 7 && (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      placeholder="Filter categories..."
                      className="w-full min-h-[36px] pl-8 pr-3 py-1 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  {visibleCategories.map((cat) => {
                    const active = category === cat.en;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.en)}
                        className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-700 border-emerald-700 text-white'
                            : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-xs font-semibold leading-tight truncate">
                          {cat.shortEn}
                        </div>
                        <div
                          className={`text-[10px] leading-tight mt-0.5 truncate ${
                            active ? 'text-emerald-100' : 'text-slate-500'
                          }`}
                        >
                          {cat.shortHi}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Sub-Category opens ONLY AFTER Category is selected */}
            {showSubCategorySection && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Sub-Category · सब-कैटेगरी{' '}
                    <span className="font-normal text-slate-500">(Optional)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddSubCat((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add New</span>
                  </button>
                </div>

                {showAddSubCat && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder={`New sub-category in ${selectedCategoryObj?.shortEn || category}...`}
                      value={newSubCatName}
                      onChange={(e) => setNewSubCatName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCreateSubCategory();
                        }
                      }}
                      className="flex-1 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                    <button
                      type="button"
                      onClick={handleCreateSubCategory}
                      className="min-h-[38px] px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>
                )}

                {availableSubCategories.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {availableSubCategories.map((sub) => {
                      const active = subCategory === sub.en;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() =>
                            setSubCategory((prev) => (prev === sub.en ? '' : sub.en))
                          }
                          className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="text-xs font-semibold">{sub.en}</span>
                          {sub.hi && sub.hi !== 'कस्टम सब-मद' && (
                            <span
                              className={`text-[10px] ml-1 ${
                                active ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              ({sub.hi})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  !showAddSubCat && (
                    <p className="text-[11px] text-slate-500">
                      No preset sub-categories here — tap <strong>+ Add New</strong> if needed.
                    </p>
                  )
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. Account / Partner / Transfer Section (Strictly relevant to selected Type) */}
        {entryType === 'Transfer' ? (
          <div className="space-y-2.5 bg-blue-50/50 border border-blue-200 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-950">
                Transfer Between Accounts · किसके पास से किसके पास
              </span>
              <button
                type="button"
                onClick={() => setShowAddAccount((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Person</span>
              </button>
            </div>

            {showAddAccount && (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Enter new person/account name..."
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  className="flex-1 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  type="button"
                  onClick={handleCreateAccount}
                  className="min-h-[38px] px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="from-account"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  From · किसके पास से
                </label>
                <select
                  id="from-account"
                  value={fromAccount}
                  onChange={(e) => setFromAccount(e.target.value)}
                  className="w-full min-h-[42px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-700"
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
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  To · किसके पास गया
                </label>
                <select
                  id="to-account"
                  value={toAccount}
                  onChange={(e) => setToAccount(e.target.value)}
                  className="w-full min-h-[42px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-700"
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
        ) : isPartnerCapitalFlow ? (
          <div
            className={`space-y-2.5 rounded-xl p-3 border ${
              isPartnerWithdrawal
                ? 'bg-rose-50/60 border-rose-200'
                : 'bg-emerald-50/60 border-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-semibold ${
                  isPartnerWithdrawal ? 'text-rose-950' : 'text-emerald-950'
                }`}
              >
                {isPartnerWithdrawal
                  ? 'Withdrawn By Partner · किस पार्टनर ने निकाला'
                  : 'Invested By Partner · किस पार्टनर ने लगाया'}
              </span>
              <button
                type="button"
                onClick={() => setShowAddAccount((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Partner</span>
              </button>
            </div>

            {showAddAccount && (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Enter new partner name..."
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  className="flex-1 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  type="button"
                  onClick={handleCreateAccount}
                  className="min-h-[38px] px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5">
              {personAccounts.map((partner) => {
                const active = partnerName === partner;
                return (
                  <button
                    key={partner}
                    type="button"
                    onClick={() => setPartnerName(partner)}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? isPartnerWithdrawal
                          ? 'bg-rose-800 border-rose-800 text-white'
                          : 'bg-emerald-800 border-emerald-800 text-white'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{partner}</div>
                  </button>
                );
              })}
            </div>

            <div>
              <label
                className={`block text-[11px] font-semibold mb-1 ${
                  isPartnerWithdrawal ? 'text-rose-950' : 'text-emerald-950'
                }`}
              >
                {isPartnerWithdrawal
                  ? 'Paid From · पैसा कहाँ से निकाला'
                  : 'Deposited In · पैसा कहाँ जमा हुआ'}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'Online / Bank', label: 'Online / Bank', sub: 'बैंक' },
                  { id: 'School Cash', label: 'School Cash', sub: 'नकद' },
                  {
                    id: 'SELF',
                    label: isPartnerWithdrawal ? 'Direct Settle' : 'Self / Direct',
                    sub: isPartnerWithdrawal ? 'आपसी हिसाब' : 'खुद के पास',
                  },
                ].map((opt) => {
                  const active = depositAccount === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectDepositAccount(opt.id)}
                      className={`min-h-[40px] px-2 py-1 rounded-lg border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-[11px] font-semibold truncate">
                        {opt.label}
                      </div>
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
          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-600 leading-relaxed">
            <strong className="text-slate-800">No cash paid now:</strong> यह रकम केवल{' '}
            <strong>{udharParty.trim() || 'इस पार्टी'}</strong> के उधार खाते में जुड़ेगी। चुकाने के लिए <strong>Wapas Kiya</strong> चुनें।
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-[11px] font-semibold text-slate-700">
                {entryType === 'Cash In' ||
                (entryType === 'Udhar' && udharSubMode === 'taken')
                  ? 'Received In Account / Person · किसके पास आया'
                  : 'Paid From Account / Person · किसके पास से गया'}
              </label>
              <button
                type="button"
                onClick={() => setShowAddAccount((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Person</span>
              </button>
            </div>

            {showAddAccount && (
              <div className="mb-2 flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Enter new person/account name..."
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  className="flex-1 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  type="button"
                  onClick={handleCreateAccount}
                  className="min-h-[38px] px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5">
              {accounts.map((acc) => {
                const active = account === acc;
                return (
                  <button
                    key={acc}
                    type="button"
                    onClick={() => handleSelectAccount(acc)}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{acc}</div>
                    <div
                      className={`text-[10px] truncate ${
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
                className={`mt-2 flex items-start gap-2.5 p-2.5 rounded-xl border transition-colors cursor-pointer select-none ${
                  paidFromOwnPocket
                    ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                    : 'bg-amber-50/70 border-amber-200 text-slate-800 hover:bg-amber-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={paidFromOwnPocket}
                  onChange={(e) => setPaidFromOwnPocket(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-slate-400 text-emerald-700 focus:ring-emerald-700 shrink-0 cursor-pointer"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold leading-snug">
                    Paid from own pocket · पार्टनर ने अपनी जेब से खर्च किया
                  </div>
                  <p className="text-[11px] leading-snug mt-0.5 text-slate-600">
                    {paidFromOwnPocket
                      ? `${account} के नाम Partner Investment (%) में भी जुड़ जाएगा।`
                      : `स्कूल का रखा पैसा खर्च हो तो बंद रखें।`}
                  </p>
                </div>
              </label>
            )}
          </div>
        )}

        {/* 5. Description + Smart Match */}
        <div>
          <label
            htmlFor="entry-description"
            className="block text-[11px] font-semibold text-slate-700 mb-1"
          >
            {entryType === 'Transfer'
              ? 'Transfer Note (Optional) · विवरण'
              : 'Description / Name · विवरण / नाम'}
          </label>
          <input
            id="entry-description"
            type="text"
            placeholder={
              entryType === 'Transfer'
                ? 'e.g., Bank to School Cash...'
                : 'e.g., Danish Mistri, Salman Flex, ACP Behat...'
            }
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setDuplicateWarning(null);
            }}
            className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />

          {smartSuggestion && (
            <div className="mt-1.5">
              <button
                type="button"
                onClick={() => {
                  setCategory(smartSuggestion.category);
                  setSubCategory(smartSuggestion.subCategory);
                  setCategoryPickerOpen(false);
                }}
                className="inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>
                  Smart Match: {smartSuggestion.category}
                  {smartSuggestion.subCategory
                    ? ` › ${smartSuggestion.subCategory}`
                    : ''}{' '}
                  · Apply
                </span>
              </button>
            </div>
          )}

          {!description.trim() && suggestions.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {suggestions.slice(0, 5).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDescription(item)}
                  className="min-h-[28px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 6. Payment Mode + Optional Bill No. Toggle */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-2 gap-1.5 flex-1">
              {(['Cash', 'Online'] as PaymentMode[]).map((mode) => {
                const active = paymentMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {mode === 'Cash' ? 'Cash · नकद' : 'Online · UPI'}
                  </button>
                );
              })}
            </div>

            {entryType !== 'Transfer' && (
              <button
                type="button"
                onClick={() => setShowBillField((v) => !v)}
                className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  showBillField || billNo
                    ? 'bg-slate-100 border-slate-300 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {showBillField ? 'Hide Bill #' : '+ Bill No.'}
              </button>
            )}
          </div>

          {entryType !== 'Transfer' && (showBillField || billNo) && (
            <input
              id="entry-bill-no"
              type="text"
              placeholder="Bill / Voucher / Receipt No. (e.g. #104)"
              value={billNo}
              onChange={(e) => setBillNo(e.target.value)}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          )}
        </div>

        {/* 7. Big Save Entry CTA */}
        <button
          type="submit"
          className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white text-sm sm:text-base font-bold transition-all shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          {editingEntry
            ? 'Update Entry · एंट्री अपडेट करें'
            : 'Save Entry · एंट्री सेव करें'}
        </button>
      </form>
    </section>
  );
}
