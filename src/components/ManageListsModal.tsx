import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  CATEGORIES,
  DEFAULT_ACCOUNTS,
  LOAN_REPAID_CATEGORY,
  LOAN_TAKEN_CATEGORY,
  PARTNER_INVESTMENT_CATEGORY,
  PARTNER_WITHDRAWAL_CATEGORY,
  SUB_CATEGORIES,
} from '../data/constants';
import { CategoryOption, FinanceEntry } from '../types/finance';

interface ManageListsModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: FinanceEntry[];
  accounts: string[];
  customCategories: CategoryOption[];
  hiddenCategories: string[];
  customSubCategories: Record<string, string[]>;
  hiddenSubCategories: Record<string, string[]>;
  onAddCategory: (nameEn: string, nameHi: string, forType: 'Expense' | 'Cash In') => void;
  onRenameCategory: (oldName: string, newName: string, newHi?: string) => void;
  onToggleHideCategory: (catName: string) => void;
  onDeleteOrMergeCategory: (catName: string, moveToCategory?: string) => void;
  onAddSubCategory: (parentCat: string, subName: string) => void;
  onRenameSubCategory: (parentCat: string, oldSub: string, newSub: string) => void;
  onToggleHideSubCategory: (parentCat: string, subName: string) => void;
  onDeleteSubCategory: (parentCat: string, subName: string, moveToSub?: string) => void;
  onAddAccount: (name: string) => void;
  onRenameAccount: (oldName: string, newName: string) => void;
  onDeleteAccount: (name: string, reassignTo?: string) => void;
}

type ManageTab = 'categories' | 'subcategories' | 'accounts';

const PROTECTED_CATEGORIES = new Set([
  PARTNER_INVESTMENT_CATEGORY,
  PARTNER_WITHDRAWAL_CATEGORY,
  LOAN_TAKEN_CATEGORY,
  LOAN_REPAID_CATEGORY,
]);

const PROTECTED_ACCOUNTS = new Set<string>(['School Cash', 'Online / Bank']);

export function ManageListsModal({
  isOpen,
  onClose,
  entries,
  accounts,
  customCategories,
  hiddenCategories,
  customSubCategories,
  hiddenSubCategories,
  onAddCategory,
  onRenameCategory,
  onToggleHideCategory,
  onDeleteOrMergeCategory,
  onAddSubCategory,
  onRenameSubCategory,
  onToggleHideSubCategory,
  onDeleteSubCategory,
  onAddAccount,
  onRenameAccount,
  onDeleteAccount,
}: ManageListsModalProps) {
  const [activeTab, setActiveTab] = useState<ManageTab>('categories');

  // Category state
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatHi, setNewCatHi] = useState('');
  const [newCatType, setNewCatType] = useState<'Expense' | 'Cash In'>('Expense');
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [editCatEn, setEditCatEn] = useState('');
  const [editCatHi, setEditCatHi] = useState('');
  const [mergeTargetCat, setMergeTargetCat] = useState<string>('');
  const [deletingCat, setDeletingCat] = useState<string | null>(null);

  // Sub-category state
  const allCategories = useMemo(() => {
    const map = new Map<string, CategoryOption>();
    CATEGORIES.forEach((c) => map.set(c.en, c));
    customCategories.forEach((c) => map.set(c.en, c));
    return Array.from(map.values());
  }, [customCategories]);

  const [selectedParentCat, setSelectedParentCat] = useState<string>(
    CATEGORIES[0].en
  );
  const [newSubName, setNewSubName] = useState('');
  const [editingSub, setEditingSub] = useState<string | null>(null);
  const [editSubName, setEditSubName] = useState('');
  const [deletingSub, setDeletingSub] = useState<string | null>(null);
  const [moveSubTarget, setMoveSubTarget] = useState<string>('');

  // Accounts state
  const [newAccName, setNewAccName] = useState('');
  const [editingAcc, setEditingAcc] = useState<string | null>(null);
  const [editAccName, setEditAccName] = useState('');
  const [deletingAcc, setDeletingAcc] = useState<string | null>(null);
  const [reassignAccTarget, setReassignAccTarget] = useState<string>('School Cash');

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    entries.forEach((e) => {
      counts.set(e.Category, (counts.get(e.Category) || 0) + 1);
    });
    return counts;
  }, [entries]);

  const subCatListForParent = useMemo(() => {
    const set = new Set<string>();
    (SUB_CATEGORIES[selectedParentCat] || []).forEach((s) => set.add(s.en));
    (customSubCategories[selectedParentCat] || []).forEach((s) => set.add(s));
    (hiddenSubCategories[selectedParentCat] || []).forEach((s) => set.add(s));
    entries.forEach((e) => {
      if (e.Category === selectedParentCat && e.Sub_Category?.trim()) {
        set.add(e.Sub_Category.trim());
      }
    });
    return Array.from(set);
  }, [selectedParentCat, customSubCategories, hiddenSubCategories, entries]);

  const subCatCounts = useMemo(() => {
    const counts = new Map<string, number>();
    entries.forEach((e) => {
      if (e.Category === selectedParentCat && e.Sub_Category?.trim()) {
        const key = e.Sub_Category.trim();
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    });
    return counts;
  }, [entries, selectedParentCat]);

  const accountCounts = useMemo(() => {
    const counts = new Map<string, number>();
    entries.forEach((e) => {
      const involved = new Set<string>();
      if (e.Account) involved.add(e.Account);
      if (e.From_Account) involved.add(e.From_Account);
      if (e.To_Account) involved.add(e.To_Account);
      involved.forEach((a) => counts.set(a, (counts.get(a) || 0) + 1));
    });
    return counts;
  }, [entries]);

  if (!isOpen) return null;

  const handleAddCatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatEn.trim()) return;
    onAddCategory(newCatEn.trim(), newCatHi.trim(), newCatType);
    setNewCatEn('');
    setNewCatHi('');
  };

  const handleAddSubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;
    onAddSubCategory(selectedParentCat, newSubName.trim());
    setNewSubName('');
  };

  const handleAddAccSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;
    onAddAccount(newAccName.trim());
    setNewAccName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-lists-title"
    >
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 id="manage-lists-title" className="text-lg font-bold text-slate-900">
              Manage Categories, Sub-Categories &amp; Persons
            </h2>
            <p className="text-xs text-slate-500">
              मद, सब-कैटेगरी व पार्टनर/खाते जोड़ें, बदलें या हटाएं (Add / Rename / Delete / Merge)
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

        {/* Tabs */}
        <div className="px-5 pt-3 border-b border-slate-200 bg-slate-50/60">
          <div className="inline-flex p-1 bg-slate-200/70 rounded-xl mb-3 max-w-full overflow-x-auto">
            {[
              { id: 'categories' as ManageTab, label: 'Categories · मद' },
              { id: 'subcategories' as ManageTab, label: 'Sub-Categories · सब-मद' },
              { id: 'accounts' as ManageTab, label: 'Persons / Accounts · खाते' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* TAB 1: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <form
                onSubmit={handleAddCatSubmit}
                className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5 space-y-2.5"
              >
                <p className="text-xs font-bold text-emerald-950">
                  + Add New Main Category · नई मुख्य कैटेगरी जोड़ें
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={newCatType}
                    onChange={(e) => setNewCatType(e.target.value as 'Expense' | 'Cash In')}
                    className="min-h-[42px] px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-900"
                  >
                    <option value="Expense">Expense · खर्च</option>
                    <option value="Cash In">Cash In · आमद</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Category name (English)..."
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    className="min-h-[42px] px-3 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Hindi label (Optional)..."
                    value={newCatHi}
                    onChange={(e) => setNewCatHi(e.target.value)}
                    className="min-h-[42px] px-3 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Category</span>
                </button>
              </form>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {allCategories.map((cat) => {
                  const count = categoryCounts.get(cat.en) || 0;
                  const isHidden = hiddenCategories.includes(cat.en);
                  const isProtected = PROTECTED_CATEGORIES.has(cat.en);
                  const isEditing = editingCat === cat.en;
                  const isDeleting = deletingCat === cat.en;
                  const catType = cat.forTypes[0] || 'Expense';
                  const mergeCandidates = allCategories.filter(
                    (c) =>
                      c.en !== cat.en &&
                      c.forTypes.includes(catType) &&
                      !hiddenCategories.includes(c.en)
                  );

                  return (
                    <div key={cat.en} className="p-3 sm:px-4 bg-white space-y-2">
                      {isEditing ? (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={editCatEn}
                            onChange={(e) => setEditCatEn(e.target.value)}
                            placeholder="Category Name"
                            className="flex-1 min-h-[38px] px-3 rounded-lg border border-slate-300 text-sm"
                          />
                          <input
                            type="text"
                            value={editCatHi}
                            onChange={(e) => setEditCatHi(e.target.value)}
                            placeholder="Hindi Label"
                            className="flex-1 min-h-[38px] px-3 rounded-lg border border-slate-300 text-sm"
                          />
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (editCatEn.trim()) {
                                  onRenameCategory(cat.en, editCatEn.trim(), editCatHi.trim());
                                }
                                setEditingCat(null);
                              }}
                              className="min-h-[38px] px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCat(null)}
                              className="min-h-[38px] px-3 rounded-lg border border-slate-300 text-xs font-medium cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold truncate ${
                                isHidden ? 'text-slate-400 line-through' : 'text-slate-900'
                              }`}
                            >
                              {cat.en}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {catType === 'Cash In' ? 'Cash In' : 'Expense'} · {cat.shortHi} ·{' '}
                              <span className="font-mono-num">{count} entries</span>
                              {isHidden ? ' · Hidden' : ''}
                            </p>
                          </div>

                          {isProtected ? (
                            <span className="text-[11px] text-slate-400 font-medium shrink-0">
                              Core System
                            </span>
                          ) : (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                title="Rename"
                                aria-label={`Rename ${cat.en}`}
                                onClick={() => {
                                  setEditingCat(cat.en);
                                  setEditCatEn(cat.en);
                                  setEditCatHi(cat.shortHi);
                                  setDeletingCat(null);
                                }}
                                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title={isHidden ? 'Show in Form' : 'Hide from Form'}
                                aria-label={`${isHidden ? 'Unhide' : 'Hide'} ${cat.en}`}
                                onClick={() => onToggleHideCategory(cat.en)}
                                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                              >
                                {isHidden ? (
                                  <Eye className="w-3.5 h-3.5 text-emerald-700" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                title="Delete / Merge"
                                aria-label={`Delete ${cat.en}`}
                                onClick={() => {
                                  if (count === 0) {
                                    onDeleteOrMergeCategory(cat.en);
                                  } else {
                                    setDeletingCat(cat.en);
                                    setMergeTargetCat(mergeCandidates[0]?.en || '');
                                  }
                                }}
                                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {isDeleting && (
                        <div className="bg-rose-50 border border-rose-200 rounded-lg p-2.5 text-xs space-y-2">
                          <p className="text-rose-900 font-medium">
                            इसमें {count} पुरानी एंट्रीज़ हैं — Delete करने से पहले उन्हें किस Category में शिफ्ट करें?
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={mergeTargetCat}
                              onChange={(e) => setMergeTargetCat(e.target.value)}
                              className="flex-1 min-h-[36px] px-2.5 rounded-lg border border-rose-300 bg-white text-xs text-slate-900"
                            >
                              {mergeCandidates.map((mc) => (
                                <option key={mc.en} value={mc.en}>
                                  Move to: {mc.en} ({mc.shortHi})
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={!mergeTargetCat}
                              onClick={() => {
                                onDeleteOrMergeCategory(cat.en, mergeTargetCat);
                                setDeletingCat(null);
                              }}
                              className="min-h-[36px] px-3 rounded-lg bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 cursor-pointer"
                            >
                              Move &amp; Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingCat(null)}
                              className="min-h-[36px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: SUB-CATEGORIES */}
          {activeTab === 'subcategories' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Parent Category · मुख्य कैटेगरी चुनें
                </label>
                <select
                  value={selectedParentCat}
                  onChange={(e) => {
                    setSelectedParentCat(e.target.value);
                    setEditingSub(null);
                    setDeletingSub(null);
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900"
                >
                  {allCategories
                    .filter((c) => !PROTECTED_CATEGORIES.has(c.en))
                    .map((c) => (
                      <option key={c.en} value={c.en}>
                        {c.en} ({c.shortHi})
                      </option>
                    ))}
                </select>
              </div>

              <form onSubmit={handleAddSubSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`Add sub-category inside ${selectedParentCat}...`}
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  className="flex-1 min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>

              {subCatListForParent.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500 border border-slate-200 rounded-xl bg-slate-50">
                  No sub-categories in {selectedParentCat} yet. Add one above!
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {subCatListForParent.map((sub) => {
                    const count = subCatCounts.get(sub) || 0;
                    const isHidden = (hiddenSubCategories[selectedParentCat] || []).includes(sub);
                    const isEditing = editingSub === sub;
                    const isDeleting = deletingSub === sub;
                    const otherSubs = subCatListForParent.filter(
                      (s) => s !== sub && !(hiddenSubCategories[selectedParentCat] || []).includes(s)
                    );

                    return (
                      <div key={sub} className="p-3 sm:px-4 bg-white space-y-2">
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editSubName}
                              onChange={(e) => setEditSubName(e.target.value)}
                              className="flex-1 min-h-[38px] px-3 rounded-lg border border-slate-300 text-sm"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (editSubName.trim()) {
                                  onRenameSubCategory(selectedParentCat, sub, editSubName.trim());
                                }
                                setEditingSub(null);
                              }}
                              className="min-h-[38px] px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSub(null)}
                              className="min-h-[38px] px-3 rounded-lg border border-slate-300 text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p
                                className={`text-sm font-semibold truncate ${
                                  isHidden ? 'text-slate-400 line-through' : 'text-slate-900'
                                }`}
                              >
                                {sub}
                              </p>
                              <p className="text-xs text-slate-500">
                                <span className="font-mono-num">{count} entries</span>
                                {isHidden ? ' · Hidden' : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                aria-label={`Rename ${sub}`}
                                onClick={() => {
                                  setEditingSub(sub);
                                  setEditSubName(sub);
                                  setDeletingSub(null);
                                }}
                                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`${isHidden ? 'Unhide' : 'Hide'} ${sub}`}
                                onClick={() => onToggleHideSubCategory(selectedParentCat, sub)}
                                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                              >
                                {isHidden ? (
                                  <Eye className="w-3.5 h-3.5 text-emerald-700" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${sub}`}
                                onClick={() => {
                                  if (count === 0) {
                                    onDeleteSubCategory(selectedParentCat, sub);
                                  } else {
                                    setDeletingSub(sub);
                                    setMoveSubTarget('');
                                  }
                                }}
                                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}

                        {isDeleting && (
                          <div className="bg-rose-50 border border-rose-200 rounded-lg p-2.5 text-xs space-y-2">
                            <p className="text-rose-900 font-medium">
                              इसमें {count} एंट्रीज़ हैं — किस Sub-Category में शिफ्ट करें (या खाली छोड़ें)?
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                value={moveSubTarget}
                                onChange={(e) => setMoveSubTarget(e.target.value)}
                                className="flex-1 min-h-[36px] px-2.5 rounded-lg border border-rose-300 bg-white text-xs text-slate-900"
                              >
                                <option value="">Clear Sub-Category (बिना सब-कैटेगरी रखें)</option>
                                {otherSubs.map((os) => (
                                  <option key={os} value={os}>
                                    Move to: {os}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteSubCategory(selectedParentCat, sub, moveSubTarget);
                                  setDeletingSub(null);
                                }}
                                className="min-h-[36px] px-3 rounded-lg bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingSub(null)}
                                className="min-h-[36px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PERSONS / ACCOUNTS */}
          {activeTab === 'accounts' && (
            <div className="space-y-4">
              <form onSubmit={handleAddAccSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Add new partner or account name..."
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  className="flex-1 min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Person</span>
                </button>
              </form>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {accounts.map((acc) => {
                  const count = accountCounts.get(acc) || 0;
                  const isProtected = PROTECTED_ACCOUNTS.has(acc);
                  const isDefaultPerson = (DEFAULT_ACCOUNTS as readonly string[]).includes(acc);
                  const isEditing = editingAcc === acc;
                  const isDeleting = deletingAcc === acc;
                  const otherAccounts = accounts.filter((a) => a !== acc);

                  return (
                    <div key={acc} className="p-3 sm:px-4 bg-white space-y-2">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editAccName}
                            onChange={(e) => setEditAccName(e.target.value)}
                            className="flex-1 min-h-[38px] px-3 rounded-lg border border-slate-300 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editAccName.trim() && editAccName.trim() !== acc) {
                                onRenameAccount(acc, editAccName.trim());
                              }
                              setEditingAcc(null);
                            }}
                            className="min-h-[38px] px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingAcc(null)}
                            className="min-h-[38px] px-3 rounded-lg border border-slate-300 text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {acc}
                            </p>
                            <p className="text-xs text-slate-500">
                              <span className="font-mono-num">{count} entries</span>
                              {isProtected ? ' · System Cash/Bank' : isDefaultPerson ? ' · Main Partner' : ''}
                            </p>
                          </div>

                          {isProtected ? (
                            <span className="text-[11px] text-slate-400 font-medium shrink-0">
                              System Account
                            </span>
                          ) : (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                aria-label={`Rename ${acc}`}
                                onClick={() => {
                                  setEditingAcc(acc);
                                  setEditAccName(acc);
                                  setDeletingAcc(null);
                                }}
                                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${acc}`}
                                onClick={() => {
                                  if (count === 0) {
                                    onDeleteAccount(acc);
                                  } else {
                                    setDeletingAcc(acc);
                                    setReassignAccTarget(otherAccounts[0] || 'School Cash');
                                  }
                                }}
                                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {isDeleting && (
                        <div className="bg-rose-50 border border-rose-200 rounded-lg p-2.5 text-xs space-y-2">
                          <p className="text-rose-900 font-medium">
                            {acc} की {count} एंट्रीज़ किस खाते में शिफ्ट करें?
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={reassignAccTarget}
                              onChange={(e) => setReassignAccTarget(e.target.value)}
                              className="flex-1 min-h-[36px] px-2.5 rounded-lg border border-rose-300 bg-white text-xs text-slate-900"
                            >
                              {otherAccounts.map((oa) => (
                                <option key={oa} value={oa}>
                                  Move entries to: {oa}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteAccount(acc, reassignAccTarget);
                                setDeletingAcc(null);
                              }}
                              className="min-h-[36px] px-3 rounded-lg bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                            >
                              Move &amp; Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingAcc(null)}
                              className="min-h-[36px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
