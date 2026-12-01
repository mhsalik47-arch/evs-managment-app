import { CategoryOption, FinanceEntry } from '../types/finance';

export const DEFAULT_ACCOUNTS = [
  'School Cash',
  'Online / Bank',
  'Salik',
  'Mujahir Sir',
] as const;

export const ACCOUNT_LABELS_HI: Record<string, string> = {
  'School Cash': 'स्कूल नकद (कैश)',
  'Online / Bank': 'ऑनलाइन / बैंक',
  'Salik': 'सालिक',
  'Mujahir Sir': 'मुजाहिर सर',
};

export const CATEGORIES: CategoryOption[] = [
  {
    id: 'Construction & Hardware',
    en: 'Construction & Hardware',
    hi: 'निर्माण व हार्डवेयर (सिमेंट, ACP, मिस्त्री आदि)',
    shortEn: 'Construction & Hardware',
    shortHi: 'निर्माण व हार्डवेयर',
    forTypes: ['Expense', 'Cash In'],
  },
  {
    id: 'Electrical & Electronics',
    en: 'Electrical & Electronics',
    hi: 'बिजली व इलेक्ट्रॉनिक्स',
    shortEn: 'Electrical & Electronics',
    shortHi: 'बिजली व इलेक्ट्रॉनिक्स',
    forTypes: ['Expense', 'Cash In'],
  },
  {
    id: 'Printing & Publicity',
    en: 'Printing & Publicity',
    hi: 'प्रिंटिंग व प्रचार (फ्लेक्स, पंपलेट, नोटबुक आदि)',
    shortEn: 'Printing & Publicity',
    shortHi: 'प्रिंटिंग व प्रचार',
    forTypes: ['Expense', 'Cash In'],
  },
  {
    id: 'Ground & Maintenance',
    en: 'Ground & Maintenance',
    hi: 'मेंटेनेंस व ग्राउंड (घास कटाई आदि)',
    shortEn: 'Ground & Maintenance',
    shortHi: 'मेंटेनेंस व ग्राउंड',
    forTypes: ['Expense', 'Cash In'],
  },
  {
    id: 'Legal & Office',
    en: 'Legal & Office',
    hi: 'कानूनी व ऑफिस (वकील, टोल टैक्स आदि)',
    shortEn: 'Legal & Office',
    shortHi: 'कानूनी व ऑफिस',
    forTypes: ['Expense', 'Cash In'],
  },
  {
    id: 'Refreshment & Guests',
    en: 'Refreshment & Guests',
    hi: 'मेहमाननवाजी / रिफ्रेशमेंट',
    shortEn: 'Refreshment & Guests',
    shortHi: 'मेहमाननवाजी / रिफ्रेशमेंट',
    forTypes: ['Expense', 'Cash In'],
  },
  {
    id: 'Staff & General',
    en: 'Staff & General',
    hi: 'स्टाफ व अन्य',
    shortEn: 'Staff & General',
    shortHi: 'स्टाफ व अन्य',
    forTypes: ['Expense', 'Cash In'],
  },
  {
    id: 'School Fund & Fees',
    en: 'School Fund & Fees',
    hi: 'स्कूल फंड व फीस आमद',
    shortEn: 'School Fund & Fees',
    shortHi: 'स्कूल फंड / फीस',
    forTypes: ['Cash In'],
  },
];

export const TRANSFER_CATEGORY = 'Transfer / Settlement';

export const QUICK_DESCRIPTIONS: Record<string, string[]> = {
  'Cash In': [
    'School Fund Deposit',
    'Student Fees Collection',
    'Management Contribution',
  ],
  'Expense': [
    'Danish Mistri',
    'Salman Flex',
    'ACP Behat',
    'Electrician & Wire',
    'Grass Cutting Labour',
    'Tea & Snacks for Guests',
  ],
  'Transfer': [
    'Cash Handover / Settlement',
    'Bank Deposit',
    'Advance for Site Expense',
  ],
};

function getRecentDate(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

export const SAMPLE_ENTRIES: FinanceEntry[] = [
  {
    id: 'evs-sample-1',
    Date: getRecentDate(6),
    Type: 'Cash In',
    Category: 'School Fund & Fees',
    Description: 'Opening School Building & Operations Fund',
    Amount: 150000,
    Account: 'Online / Bank',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Online',
    Created_At: new Date(Date.now() - 6 * 86400000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-2',
    Date: getRecentDate(5),
    Type: 'Cash In',
    Category: 'School Fund & Fees',
    Description: 'Admission & Tuition Fee Counter Collection',
    Amount: 45000,
    Account: 'School Cash',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Cash',
    Created_At: new Date(Date.now() - 5 * 86400000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-3',
    Date: getRecentDate(4),
    Type: 'Transfer',
    Category: TRANSFER_CATEGORY,
    Description: 'Site & Hardware Expense Advance to Salik',
    Amount: 30000,
    Account: '',
    From_Account: 'Online / Bank',
    To_Account: 'Salik',
    Payment_Mode: 'Online',
    Created_At: new Date(Date.now() - 4 * 86400000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-4',
    Date: getRecentDate(4),
    Type: 'Transfer',
    Category: TRANSFER_CATEGORY,
    Description: 'Cash Handover to Mujahir Sir for Local Work',
    Amount: 25000,
    Account: '',
    From_Account: 'School Cash',
    To_Account: 'Mujahir Sir',
    Payment_Mode: 'Cash',
    Created_At: new Date(Date.now() - 4 * 86400000 + 3600000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-5',
    Date: getRecentDate(3),
    Type: 'Expense',
    Category: 'Construction & Hardware',
    Description: 'ACP Behat & Gate Sheet Material',
    Amount: 18500,
    Account: 'Salik',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Online',
    Created_At: new Date(Date.now() - 3 * 86400000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-6',
    Date: getRecentDate(2),
    Type: 'Expense',
    Category: 'Construction & Hardware',
    Description: 'Danish Mistri — Boundary & Plaster Labour',
    Amount: 9500,
    Account: 'Mujahir Sir',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Cash',
    Created_At: new Date(Date.now() - 2 * 86400000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-7',
    Date: getRecentDate(1),
    Type: 'Expense',
    Category: 'Printing & Publicity',
    Description: 'Salman Flex — School Admission Banners & Pamphlets',
    Amount: 6400,
    Account: 'Salik',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Online',
    Created_At: new Date(Date.now() - 1 * 86400000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-8',
    Date: getRecentDate(1),
    Type: 'Expense',
    Category: 'Ground & Maintenance',
    Description: 'Playground Grass Cutting & Leveling',
    Amount: 2800,
    Account: 'Mujahir Sir',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Cash',
    Created_At: new Date(Date.now() - 1 * 86400000 + 7200000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-9',
    Date: getRecentDate(0),
    Type: 'Expense',
    Category: 'Electrical & Electronics',
    Description: 'Classroom LED Lights & Main Switch Wiring',
    Amount: 4200,
    Account: 'Online / Bank',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Online',
    Created_At: new Date().toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-10',
    Date: getRecentDate(0),
    Type: 'Expense',
    Category: 'Refreshment & Guests',
    Description: 'Parents & Inspection Guests Tea & Snacks',
    Amount: 850,
    Account: 'School Cash',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Cash',
    Created_At: new Date().toISOString(),
    syncStatus: 'local',
  },
];

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Account', 'From_Account', 'To_Account', 'Payment_Mode', 'Created_At'];
  
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }
  
  var data = JSON.parse(e.postData.contents);
  var rows = Array.isArray(data) ? data : [data];
  
  rows.forEach(function(item) {
    sheet.appendRow([
      item.Date || '',
      item.Type || '',
      item.Category || '',
      item.Description || '',
      Number(item.Amount) || 0,
      item.Account || '',
      item.From_Account || '',
      item.To_Account || '',
      item.Payment_Mode || '',
      item.Created_At || ''
    ]);
  });
  
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', count: rows.length }))
    .setMimeType(ContentService.MimeType.JSON);
}`;
