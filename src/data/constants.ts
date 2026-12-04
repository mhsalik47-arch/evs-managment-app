import { CategoryOption, FinanceEntry, SubCategoryOption } from '../types/finance';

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
  // Expense Categories
  {
    id: 'Books & Stationery',
    en: 'Books & Stationery',
    hi: 'किताबें, नोटबुक्स व स्टेशनरी (कॉपियाँ, चॉक, मार्कर)',
    shortEn: 'Books & Stationery',
    shortHi: 'किताबें व नोटबुक्स',
    forTypes: ['Expense'],
  },
  {
    id: 'Teachers & Staff',
    en: 'Teachers & Staff',
    hi: 'टीचर व स्टाफ खर्च (सैलरी, टीचर पर खर्च, एडवांस)',
    shortEn: 'Teachers & Staff',
    shortHi: 'टीचर व स्टाफ',
    forTypes: ['Expense'],
  },
  {
    id: 'Construction & Hardware',
    en: 'Construction & Hardware',
    hi: 'निर्माण व हार्डवेयर (सिमेंट, ACP, मिस्त्री आदि)',
    shortEn: 'Construction & Hardware',
    shortHi: 'निर्माण व हार्डवेयर',
    forTypes: ['Expense'],
  },
  {
    id: 'Furniture & Setup',
    en: 'Furniture & Setup',
    hi: 'फर्नीचर व क्लासरूम (डेस्क-बेंच, व्हाइटबोर्ड, अलमारी)',
    shortEn: 'Furniture & Setup',
    shortHi: 'फर्नीचर व सेटअप',
    forTypes: ['Expense'],
  },
  {
    id: 'Electrical & Electronics',
    en: 'Electrical & Electronics',
    hi: 'बिजली व इलेक्ट्रॉनिक्स (लाइट, पंखे, वायरिंग)',
    shortEn: 'Electrical & Electronics',
    shortHi: 'बिजली व इलेक्ट्रॉनिक्स',
    forTypes: ['Expense'],
  },
  {
    id: 'Transport & Fuel',
    en: 'Transport & Fuel',
    hi: 'वाहन व ईंधन (वैन डीजल/पेट्रोल, किराया, रिपेयर)',
    shortEn: 'Transport & Fuel',
    shortHi: 'वाहन व डीजल',
    forTypes: ['Expense'],
  },
  {
    id: 'Printing & Publicity',
    en: 'Printing & Publicity',
    hi: 'प्रिंटिंग व प्रचार (फ्लेक्स, पंपलेट, पोस्टर)',
    shortEn: 'Printing & Publicity',
    shortHi: 'प्रिंटिंग व प्रचार',
    forTypes: ['Expense'],
  },
  {
    id: 'Ground & Maintenance',
    en: 'Ground & Maintenance',
    hi: 'मेंटेनेंस व ग्राउंड (घास कटाई, सफाई)',
    shortEn: 'Ground & Maintenance',
    shortHi: 'मेंटेनेंस व ग्राउंड',
    forTypes: ['Expense'],
  },
  {
    id: 'Bills, Internet & Rent',
    en: 'Bills, Internet & Rent',
    hi: 'बिजली बिल, वाई-फाई व किराया',
    shortEn: 'Bills, Internet & Rent',
    shortHi: 'बिल, इंटरनेट व किराया',
    forTypes: ['Expense'],
  },
  {
    id: 'Events & Sports',
    en: 'Events & Sports',
    hi: 'कार्यक्रम व खेलकूद (15 अगस्त, फंक्शन, मेडल)',
    shortEn: 'Events & Sports',
    shortHi: 'कार्यक्रम व खेलकूद',
    forTypes: ['Expense'],
  },
  {
    id: 'Legal & Office',
    en: 'Legal & Office',
    hi: 'कानूनी व ऑफिस (वकील, टोल टैक्स, कागज़ात)',
    shortEn: 'Legal & Office',
    shortHi: 'कानूनी व ऑफिस',
    forTypes: ['Expense'],
  },
  {
    id: 'Refreshment & Guests',
    en: 'Refreshment & Guests',
    hi: 'मेहमाननवाजी / रिफ्रेशमेंट (चाय-नाश्ता)',
    shortEn: 'Refreshment & Guests',
    shortHi: 'मेहमाननवाजी',
    forTypes: ['Expense'],
  },
  {
    id: 'Staff & General',
    en: 'Staff & General',
    hi: 'अन्य सामान्य खर्च',
    shortEn: 'General & Other',
    shortHi: 'अन्य खर्च',
    forTypes: ['Expense'],
  },
  {
    id: 'Loan / Udhar Repaid',
    en: 'Loan / Udhar Repaid',
    hi: 'उधार / लोन वापसी (किस्त या बकाया भुगतान)',
    shortEn: 'Loan / Udhar Repaid',
    shortHi: 'उधार / लोन वापसी',
    forTypes: ['Expense'],
  },
  {
    id: 'Partner Withdrawal',
    en: 'Partner Withdrawal',
    hi: 'पार्टनर निकासी (अपना निवेश वापस लिया)',
    shortEn: 'Partner Withdrawal',
    shortHi: 'पार्टनर निकासी',
    forTypes: ['Expense'],
  },

  // Cash In / Income Categories
  {
    id: 'Admission & Tuition Fees',
    en: 'Admission & Tuition Fees',
    hi: 'एडमिशन व ट्यूशन फीस (मासिक फीस)',
    shortEn: 'Admission & Tuition Fees',
    shortHi: 'एडमिशन व ट्यूशन फीस',
    forTypes: ['Cash In'],
  },
  {
    id: 'Books & Uniform Sale',
    en: 'Books & Uniform Sale',
    hi: 'नोटबुक्स, किताबें व ड्रेस से आमद',
    shortEn: 'Books & Uniform Sale',
    shortHi: 'नोटबुक / किताब आमद',
    forTypes: ['Cash In'],
  },
  {
    id: 'Transport & Van Fees',
    en: 'Transport & Van Fees',
    hi: 'वैन व ट्रांसपोर्ट फीस',
    shortEn: 'Transport & Van Fees',
    shortHi: 'वैन / ट्रांसपोर्ट फीस',
    forTypes: ['Cash In'],
  },
  {
    id: 'Exam & Other Fees',
    en: 'Exam & Other Fees',
    hi: 'एग्ज़ाम, आई-कार्ड व अन्य फीस',
    shortEn: 'Exam & Other Fees',
    shortHi: 'एग्ज़ाम व अन्य फीस',
    forTypes: ['Cash In'],
  },
  {
    id: 'School Fund & Fees',
    en: 'School Fund & Fees',
    hi: 'स्कूल फंड व सामान्य आमद',
    shortEn: 'School Fund & Fees',
    shortHi: 'स्कूल फंड / सामान्य',
    forTypes: ['Cash In'],
  },
  {
    id: 'Partner Investment',
    en: 'Partner Investment',
    hi: 'पार्टनर निवेश (पार्टनर द्वारा लगाया पैसा)',
    shortEn: 'Partner Investment',
    shortHi: 'पार्टनर निवेश',
    forTypes: ['Cash In'],
  },
  {
    id: 'Loan / Udhar Taken',
    en: 'Loan / Udhar Taken',
    hi: 'उधार / लोन लिया (नकद या बैंक में)',
    shortEn: 'Loan / Udhar Taken',
    shortHi: 'उधार / लोन लिया',
    forTypes: ['Cash In'],
  },
];

export const TRANSFER_CATEGORY = 'Transfer / Settlement';
export const PARTNER_INVESTMENT_CATEGORY = 'Partner Investment';
export const PARTNER_WITHDRAWAL_CATEGORY = 'Partner Withdrawal';
export const LOAN_TAKEN_CATEGORY = 'Loan / Udhar Taken';
export const LOAN_REPAID_CATEGORY = 'Loan / Udhar Repaid';
export const DIRECT_SETTLEMENT_ACCOUNT = 'Direct Settlement';

export const SUB_CATEGORIES: Record<string, SubCategoryOption[]> = {
  'Construction & Hardware': [
    { id: 'Mistri & Labour', en: 'Mistri & Labour', hi: 'मिस्त्री व लेबर (Wakeel, Lokesh, Bundu, Danish)' },
    { id: 'Material & Pipe', en: 'Material & Pipe', hi: 'पाइप, सिमेंट, सरिया, ACP व हार्डवेयर' },
    { id: 'Bhada / Kiraya', en: 'Bhada / Kiraya', hi: 'माल भाड़ा व गाड़ी किराया' },
  ],
  'Furniture & Setup': [
    { id: 'Kids Chairs & Desks', en: 'Kids Chairs & Desks', hi: 'बच्चों की कुर्सी व डेस्क-बेंच' },
    { id: 'Office & Classroom Setup', en: 'Office & Classroom Setup', hi: 'ऑफिस सेटअप, टेबल व बोर्ड' },
    { id: 'Furniture Kiraya / Freight', en: 'Furniture Kiraya / Freight', hi: 'फर्नीचर किराया व भाड़ा' },
  ],
  'Printing & Publicity': [
    { id: 'Flex & Banners', en: 'Flex & Banners', hi: 'फ्लेक्स, बैनर व होर्डिंग' },
    { id: 'Recording & Audio', en: 'Recording & Audio', hi: 'प्रचार रिकॉर्डिंग व माइक' },
    { id: 'Pamphlets & ID Cards', en: 'Pamphlets & ID Cards', hi: 'पंपलेट, प्रॉस्पेक्टस व आई-कार्ड' },
  ],
  'Legal & Office': [
    { id: 'Society & Recognition', en: 'Society & Recognition', hi: 'सोसाइटी रजिस्ट्रेशन व मान्यता' },
    { id: 'Advocate & Notary', en: 'Advocate & Notary', hi: 'वकील, स्टाम्प व कागज़ात' },
    { id: 'Toll & Office Misc', en: 'Toll & Office Misc', hi: 'टोल टैक्स व ऑफिस खर्च' },
  ],
  'Books & Stationery': [
    { id: 'Notebooks', en: 'Notebooks', hi: 'नोटबुक्स / कॉपियाँ' },
    { id: 'Textbooks & Syllabus', en: 'Textbooks & Syllabus', hi: 'किताबें व सिलेबस' },
    { id: 'Stationery & Registers', en: 'Stationery & Registers', hi: 'चॉक, मार्कर, रजिस्टर व पेपर' },
  ],
  'Teachers & Staff': [
    { id: 'Teacher Salary', en: 'Teacher Salary', hi: 'टीचर सैलरी' },
    { id: 'Teacher Expense', en: 'Teacher Expense', hi: 'टीचर के ऊपर खर्च / यात्रा' },
    { id: 'Staff & Helper Advance', en: 'Staff & Helper Advance', hi: 'स्टाफ व हेल्पर एडवांस' },
  ],
  'Electrical & Electronics': [
    { id: 'Lights & Fans', en: 'Lights & Fans', hi: 'लाइट, पंखे व वायरिंग' },
    { id: 'Inverter & Battery', en: 'Inverter & Battery', hi: 'इन्वटर व बैटरी' },
    { id: 'CCTV & Sound', en: 'CCTV & Sound', hi: 'CCTV व माइक-स्पीकर' },
  ],
  'Transport & Fuel': [
    { id: 'Diesel / Petrol', en: 'Diesel / Petrol', hi: 'डीज़ल / पेट्रोल' },
    { id: 'Driver & Repair', en: 'Driver & Repair', hi: 'ड्राइवर व गाड़ी रिपेयर' },
    { id: 'Auto / Conveyance', en: 'Auto / Conveyance', hi: 'किराया / भाड़ा' },
  ],
  'Ground & Maintenance': [
    { id: 'Grass & Ground Work', en: 'Grass & Ground Work', hi: 'घास कटाई व मैदान' },
    { id: 'Cleaning & Repair', en: 'Cleaning & Repair', hi: 'सफाई, गेट व रिपेयर' },
  ],
  'Bills, Internet & Rent': [
    { id: 'Electricity Bill', en: 'Electricity Bill', hi: 'बिजली बिल' },
    { id: 'Wi-Fi / Internet', en: 'Wi-Fi / Internet', hi: 'वाई-फाई / इंटरनेट' },
    { id: 'Building Rent', en: 'Building Rent', hi: 'किराया' },
  ],
  'Events & Sports': [
    { id: 'Functions & Stage', en: 'Functions & Stage', hi: 'फंक्शन व स्टेज' },
    { id: 'Sports & Medals', en: 'Sports & Medals', hi: 'खेल सामान व मेडल' },
  ],
  'Refreshment & Guests': [
    { id: 'Guests Tea & Snacks', en: 'Guests Tea & Snacks', hi: 'मेहमान चाय-नाश्ता' },
    { id: 'Staff & Meeting Refreshment', en: 'Staff & Meeting Refreshment', hi: 'स्टाफ / मीटिंग नाश्ता' },
  ],
  'Staff & General': [
    { id: 'Notebooks / Local Purchase', en: 'Notebooks / Local Purchase', hi: 'नोटबुक्स व स्थानीय खरीद' },
    { id: 'General Misc', en: 'General Misc', hi: 'अन्य फुटकर खर्च' },
  ],
  'Admission & Tuition Fees': [
    { id: 'Tuition Fees', en: 'Tuition Fees', hi: 'मासिक ट्यूशन फीस' },
    { id: 'Admission Fees', en: 'Admission Fees', hi: 'नया एडमिशन फीस' },
    { id: 'Registration Fees', en: 'Registration Fees', hi: 'रजिस्ट्रेशन फॉर्म फीस' },
  ],
  'Books & Uniform Sale': [
    { id: 'Notebooks Sale', en: 'Notebooks Sale', hi: 'नोटबुक बिक्री' },
    { id: 'Books & Diary Sale', en: 'Books & Diary Sale', hi: 'किताब व डायरी बिक्री' },
    { id: 'Uniform / Tie / Belt', en: 'Uniform / Tie / Belt', hi: 'ड्रेस, टाई व बेल्ट' },
  ],
  'Transport & Van Fees': [
    { id: 'Monthly Van Fee', en: 'Monthly Van Fee', hi: 'मासिक वैन फीस' },
  ],
  'Exam & Other Fees': [
    { id: 'Exam Fee', en: 'Exam Fee', hi: 'परीक्षा फीस' },
    { id: 'ID Card & TC Fee', en: 'ID Card & TC Fee', hi: 'आई-कार्ड व टी.सी. फीस' },
  ],
  'School Fund & Fees': [
    { id: 'School Fund', en: 'School Fund', hi: 'स्कूल फंड' },
    { id: 'Management Deposit', en: 'Management Deposit', hi: 'मैनेजमेंट जमा' },
  ],
};

export const QUICK_DESCRIPTIONS: Record<string, string[]> = {
  'Cash In': [
    'Partner Capital Investment',
    'Student Fees Collection',
    'Notebooks Sold to Students',
    'School Fund Deposit',
  ],
  'Expense': [
    'Notebooks Purchased (नोटबुक्स लीं)',
    'Teacher Expense (टीचर के ऊपर खर्च)',
    'Danish Mistri',
    'Salman Flex',
    'ACP Behat',
    'School Van Diesel',
  ],
  'Transfer': [
    'Cash Handover / Settlement',
    'Bank Deposit',
    'Advance for Site Expense',
  ],
  'Udhar': [
    'Cash Loan for School Work',
    'Cement & Hardware Credit Bill',
    'Notebooks Credit Bill',
    'Udhar / Loan Installment Repaid',
  ],
};

export const CATEGORY_QUICK_DESCRIPTIONS: Record<string, string[]> = {
  'Books & Stationery': [
    'Notebooks Purchased (नोटबुक्स लीं)',
    'Textbooks & Syllabus Set',
    'Chalk, Markers & Duster',
    'Attendance Registers & Exam Papers',
  ],
  'Teachers & Staff': [
    'Teacher Expense (टीचर के ऊपर खर्च)',
    'Teacher Salary Payment',
    'Teacher Travel / Training Expense',
    'Staff Advance / Helper Salary',
  ],
  'Construction & Hardware': [
    'Danish Mistri',
    'ACP Behat',
    'Cement, Sand & Hardware',
    'Plumbing & Paint Material',
  ],
  'Furniture & Setup': [
    'Student Desks & Benches',
    'Whiteboard & Stand',
    'Teacher Chair & Table',
    'Almirah / Water Cooler',
  ],
  'Electrical & Electronics': [
    'Classroom LED Lights & Fans',
    'Electrician & Wiring',
    'Inverter / Battery Setup',
    'Mic / Speaker / CCTV',
  ],
  'Transport & Fuel': [
    'School Van Diesel / Petrol',
    'Driver Salary / Expense',
    'Vehicle Repair & Servicing',
    'Auto / Travel Fare',
  ],
  'Printing & Publicity': [
    'Salman Flex — Banners',
    'Admission Pamphlets & Prospectus',
    'ID Cards & Receipt Books',
    'Hoarding / Wall Painting',
  ],
  'Ground & Maintenance': [
    'Playground Grass Cutting',
    'School Cleaning & Sweeping',
    'Gate & Boundary Repair',
    'Garden & Water Tank Cleaning',
  ],
  'Bills, Internet & Rent': [
    'Electricity Bill',
    'Wi-Fi / Internet Recharge',
    'Generator Diesel',
    'Building / Premises Rent',
  ],
  'Events & Sports': [
    '15 Aug / 26 Jan Function',
    'Annual Function & Stage',
    'Sports Items (Bat, Ball, Carrom)',
    'Medals, Trophies & Certificates',
  ],
  'Legal & Office': [
    'Advocate / Recognition File Fee',
    'Toll Tax & Conveyance',
    'Notary & Stamp Paper',
    'Office Stationery & Printing',
  ],
  'Refreshment & Guests': [
    'Guests Tea & Snacks',
    'Parents Meeting Refreshment',
    'Staff Tea & Water',
    'Sweets Distribution',
  ],
  'Admission & Tuition Fees': [
    'Monthly Tuition Fee Collection',
    'New Admission Fees',
    'Registration Form Fees',
  ],
  'Books & Uniform Sale': [
    'Notebooks Sold to Students',
    'Books & Diary Set Sale',
    'School Uniform / Tie / Belt Sale',
  ],
  'Transport & Van Fees': [
    'Monthly Van / Bus Fees',
  ],
  'Exam & Other Fees': [
    'Half-Yearly / Annual Exam Fees',
    'ID Card & Diary Charges',
    'TC / Certificate Fee',
  ],
  'School Fund & Fees': [
    'School Fund Deposit',
    'Management Contribution',
  ],
  'Partner Investment': [
    'Partner Capital Investment',
    'Building & Setup Capital',
    'Monthly Expense Contribution',
  ],
  'Loan / Udhar Taken': [
    'Short-term Cash Loan Taken',
    'Building Work Loan',
    'Emergency Fund Udhar',
  ],
  'Loan / Udhar Repaid': [
    'Loan / Udhar Partial Return',
    'Shop Credit Bill Payment',
    'Full Udhar Settlement',
  ],
  'Partner Withdrawal': [
    'Partner Capital Withdrawal',
    '50-50 Partner Mutual Settlement',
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
    Category: PARTNER_INVESTMENT_CATEGORY,
    Description: 'Opening Building & Setup Capital — Salik',
    Amount: 90000,
    Account: 'Online / Bank',
    From_Account: 'Salik',
    To_Account: '',
    Payment_Mode: 'Online',
    Created_At: new Date(Date.now() - 6 * 86400000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-1b',
    Date: getRecentDate(6),
    Type: 'Cash In',
    Category: PARTNER_INVESTMENT_CATEGORY,
    Description: 'Opening Building & Setup Capital — Mujahir Sir',
    Amount: 60000,
    Account: 'Online / Bank',
    From_Account: 'Mujahir Sir',
    To_Account: '',
    Payment_Mode: 'Online',
    Created_At: new Date(Date.now() - 6 * 86400000 + 1800000).toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-2',
    Date: getRecentDate(5),
    Type: 'Cash In',
    Category: 'Admission & Tuition Fees',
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
    Category: 'Books & Stationery',
    Description: 'Notebooks Purchased (नोटबुक्स लीं) — 500 Copies Bundle',
    Amount: 12000,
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
    Category: 'Teachers & Staff',
    Description: 'Teacher Expense (टीचर के ऊपर खर्च) — Travel & Staff Tea',
    Amount: 2400,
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
    Type: 'Cash In',
    Category: 'Books & Uniform Sale',
    Description: 'Notebooks Sold to Students — Counter Collection',
    Amount: 7500,
    Account: 'School Cash',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Cash',
    Created_At: new Date().toISOString(),
    syncStatus: 'local',
  },
  {
    id: 'evs-sample-10',
    Date: getRecentDate(0),
    Type: 'Expense',
    Category: 'Printing & Publicity',
    Description: 'Salman Flex — School Admission Banners & Pamphlets',
    Amount: 6400,
    Account: 'Online / Bank',
    From_Account: '',
    To_Account: '',
    Payment_Mode: 'Online',
    Created_At: new Date().toISOString(),
    syncStatus: 'local',
  },
];

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `// EVS PUBLIC SCHOOL — 2-Way Sync + Auto-Creating Multi-Sheet Script
// App <-> Google Sheet दोनों तरफ से Update, Add और Delete अपने-आप सिंक होंगे!
// Transactions में Sub_Category सीधे Category (C) और Description (E) के बीच Column D में दिखेगी!
// सारी Sheets (Transactions, Account_Summary, Partner_Investment, Loan_Udhar_Summary, Category_Summary, SubCategory_Summary, Monthly_Summary, School_Heads_Summary) अपने-आप बन जाएंगी!

var TX_SHEET = 'Transactions';
var ACC_SHEET = 'Account_Summary';
var CAT_SHEET = 'Category_Summary';
var SUBCAT_SHEET = 'SubCategory_Summary';
var MON_SHEET = 'Monthly_Summary';
var PARTNER_SHEET = 'Partner_Investment';
var HEADS_SHEET = 'School_Heads_Summary';
var UDHAR_SHEET = 'Loan_Udhar_Summary';

// A:Date, B:Type, C:Category, D:Sub_Category, E:Description, F:Amount, G:Account, H:From_Account, I:To_Account, J:Payment_Mode, K:Bill_No, L:Created_At, M:Entry_ID
var TX_HEADERS = [
  'Date', 'Type', 'Category', 'Sub_Category', 'Description', 'Amount',
  'Account', 'From_Account', 'To_Account', 'Payment_Mode', 'Bill_No', 'Created_At', 'Entry_ID'
];

var DEFAULT_PERSONS = ['School Cash', 'Online / Bank', 'Salik', 'Mujahir Sir'];
var DEFAULT_PARTNERS = ['Salik', 'Mujahir Sir'];
var DEFAULT_CATEGORIES = [
  'Books & Stationery',
  'Teachers & Staff',
  'Construction & Hardware',
  'Furniture & Setup',
  'Electrical & Electronics',
  'Transport & Fuel',
  'Printing & Publicity',
  'Ground & Maintenance',
  'Bills, Internet & Rent',
  'Events & Sports',
  'Legal & Office',
  'Refreshment & Guests',
  'Staff & General',
  'Loan / Udhar Repaid',
  'Partner Withdrawal',
  'Admission & Tuition Fees',
  'Books & Uniform Sale',
  'Transport & Van Fees',
  'Exam & Other Fees',
  'School Fund & Fees',
  'Partner Investment',
  'Loan / Udhar Taken'
];

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureAllSheets_(ss);
  rebuildMonthlySummary_(ss);
}

// 2-WAY PULL: App calls GET ?action=pull to fetch all rows from Sheet
function doGet(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var txSheet = ensureAllSheets_(ss);
    var tz = Session.getScriptTimeZone();
    var lastRow = txSheet.getLastRow();
    var rows = [];
    var extraAccounts = [];
    var extraCategories = [];
    var extraPartners = [];
    var extraUdharParties = [];
    var extraSubCats = [];

    if (lastRow > 1) {
      var values = txSheet.getRange(2, 1, lastRow - 1, 13).getValues();
      var dirty = false;

      for (var i = 0; i < values.length; i++) {
        var r = values[i];
        if (!r[0] && !r[1] && !r[4] && !r[5]) continue;

        var dateStr = '';
        if (r[0] instanceof Date) {
          dateStr = Utilities.formatDate(r[0], tz, 'yyyy-MM-dd');
        } else if (r[0]) {
          dateStr = String(r[0]).trim().slice(0, 10);
        } else {
          dateStr = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
          values[i][0] = dateStr;
          dirty = true;
        }

        var createdAt = r[11] instanceof Date
          ? r[11].toISOString()
          : (r[11] ? String(r[11]) : new Date().toISOString());
        if (!r[11]) {
          values[i][11] = createdAt;
          dirty = true;
        }

        var entryId = r[12] ? String(r[12]).trim() : '';
        if (!entryId) {
          entryId = 'sheet-' + (new Date().getTime()) + '-' + (i + 2);
          values[i][12] = entryId;
          dirty = true;
        }

        var typeVal = String(r[1] || 'Expense').trim();
        var catVal = String(r[2] || (typeVal === 'Transfer' ? 'Transfer / Settlement' : 'Staff & General')).trim();
        var subCatVal = String(r[3] || '').trim();
        var descVal = String(r[4] || '').trim();
        var amtVal = Number(r[5]) || 0;
        var accVal = String(r[6] || '').trim();
        var fromVal = String(r[7] || '').trim();
        var toVal = String(r[8] || '').trim();
        var modeVal = String(r[9] || 'Cash').trim() === 'Online' ? 'Online' : 'Cash';
        var billNoVal = String(r[10] || '').trim();

        [accVal, fromVal, toVal].forEach(function(a) {
          var isNonAccountMarker =
            !a ||
            a === 'Credit Bill' ||
            a === 'Direct Settlement' ||
            (typeVal === 'Cash In' && catVal === 'Loan / Udhar Taken' && a === fromVal) ||
            (typeVal === 'Udhar' && (a === fromVal || a === toVal)) ||
            (typeVal === 'Expense' && catVal === 'Loan / Udhar Repaid' && a === toVal);
          if (!isNonAccountMarker && extraAccounts.indexOf(a) === -1) {
            extraAccounts.push(a);
          }
        });
        if (catVal && catVal !== 'Transfer / Settlement' && extraCategories.indexOf(catVal) === -1) {
          extraCategories.push(catVal);
        }
        if (catVal && subCatVal) {
          extraSubCats.push({ cat: catVal, sub: subCatVal });
        }
        if (
          (typeVal === 'Cash In' && catVal === 'Partner Investment') ||
          (typeVal === 'Expense' && catVal === 'Partner Withdrawal')
        ) {
          var pName = fromVal || accVal;
          if (
            pName &&
            pName !== 'School Cash' &&
            pName !== 'Online / Bank' &&
            pName !== 'Direct Settlement' &&
            extraPartners.indexOf(pName) === -1
          ) {
            extraPartners.push(pName);
          }
        }
        if ((typeVal === 'Cash In' && catVal === 'Loan / Udhar Taken') || typeVal === 'Udhar') {
          if (fromVal && extraUdharParties.indexOf(fromVal) === -1) {
            extraUdharParties.push(fromVal);
          }
        }
        if (typeVal === 'Expense' && catVal === 'Loan / Udhar Repaid') {
          if (toVal && extraUdharParties.indexOf(toVal) === -1) {
            extraUdharParties.push(toVal);
          }
        }

        rows.push({
          Date: dateStr,
          Type: typeVal,
          Category: catVal,
          Sub_Category: subCatVal,
          Description: descVal,
          Amount: amtVal,
          Account: accVal,
          From_Account: fromVal,
          To_Account: toVal,
          Payment_Mode: modeVal,
          Bill_No: billNoVal,
          Created_At: createdAt,
          Entry_ID: entryId
        });
      }

      if (dirty) {
        txSheet.getRange(2, 1, lastRow - 1, 13).setValues(values);
      }
    }

    syncAccountSummaryRows_(ss, extraAccounts);
    syncCategorySummaryRows_(ss, extraCategories);
    syncSubCategorySummaryRows_(ss, extraSubCats);
    syncPartnerSheetRows_(ss, extraPartners);
    syncUdharSheetRows_(ss, extraUdharParties);
    rebuildMonthlySummary_(ss);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', rows: rows }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// 2-WAY PUSH: App sends upsert, delete, or sync_all via POST
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var txSheet = ensureAllSheets_(ss);
    var body = JSON.parse(e.postData.contents);
    var action = body.action || 'upsert';

    if (action === 'delete' && body.id) {
      deleteRowById_(txSheet, String(body.id));
      rebuildMonthlySummary_(ss);
      return jsonOut_({ status: 'ok', deleted: body.id });
    }

    var items = [];
    if (action === 'sync_all' && Array.isArray(body.entries)) {
      items = body.entries;
    } else if (action === 'upsert' && body.entry) {
      items = [body.entry];
    } else if (Array.isArray(body)) {
      items = body;
    } else if (body && body.Date) {
      items = [body];
    }

    var idToRow = buildIdRowMap_(txSheet);
    var extraAccounts = [];
    var extraCategories = [];
    var extraPartners = [];
    var extraUdharParties = [];
    var extraSubCats = [];

    items.forEach(function(item) {
      var id = String(item.Entry_ID || item.id || '').trim() || ('app-' + new Date().getTime());
      var itemType = String(item.Type || 'Expense').trim();
      var itemCat = String(item.Category || '').trim();
      var itemSubCat = String(item.Sub_Category || '').trim();
      var itemBillNo = String(item.Bill_No || '').trim();
      var rowValues = [
        item.Date || '',
        itemType,
        itemCat,
        itemSubCat,
        item.Description || '',
        Number(item.Amount) || 0,
        item.Account || '',
        item.From_Account || '',
        item.To_Account || '',
        item.Payment_Mode || 'Cash',
        itemBillNo,
        item.Created_At || new Date().toISOString(),
        id
      ];

      if (id && idToRow[id]) {
        txSheet.getRange(idToRow[id], 1, 1, 13).setValues([rowValues]);
      } else {
        txSheet.appendRow(rowValues);
        idToRow[id] = txSheet.getLastRow();
      }

      [item.Account, item.From_Account, item.To_Account].forEach(function(a) {
        var isNonAccountMarker =
          !a ||
          a === 'Credit Bill' ||
          a === 'Direct Settlement' ||
          (itemType === 'Cash In' && itemCat === 'Loan / Udhar Taken' && a === item.From_Account) ||
          (itemType === 'Udhar' && (a === item.From_Account || a === item.To_Account)) ||
          (itemType === 'Expense' && itemCat === 'Loan / Udhar Repaid' && a === item.To_Account);
        if (!isNonAccountMarker && extraAccounts.indexOf(a) === -1) {
          extraAccounts.push(a);
        }
      });
      if (itemCat && itemCat !== 'Transfer / Settlement' && extraCategories.indexOf(itemCat) === -1) {
        extraCategories.push(itemCat);
      }
      if (itemCat && itemSubCat) {
        extraSubCats.push({ cat: itemCat, sub: itemSubCat });
      }
      if (
        (itemType === 'Cash In' && itemCat === 'Partner Investment') ||
        (itemType === 'Expense' && itemCat === 'Partner Withdrawal')
      ) {
        var pName = String(item.From_Account || item.Account || '').trim();
        if (
          pName &&
          pName !== 'School Cash' &&
          pName !== 'Online / Bank' &&
          pName !== 'Direct Settlement' &&
          extraPartners.indexOf(pName) === -1
        ) {
          extraPartners.push(pName);
        }
      }
      if ((itemType === 'Cash In' && itemCat === 'Loan / Udhar Taken') || itemType === 'Udhar') {
        var uParty = String(item.From_Account || '').trim();
        if (uParty && extraUdharParties.indexOf(uParty) === -1) {
          extraUdharParties.push(uParty);
        }
      }
      if (itemType === 'Expense' && itemCat === 'Loan / Udhar Repaid') {
        var rParty = String(item.To_Account || '').trim();
        if (rParty && extraUdharParties.indexOf(rParty) === -1) {
          extraUdharParties.push(rParty);
        }
      }
    });

    if (txSheet.getLastRow() > 1) {
      txSheet.getRange(2, 6, txSheet.getLastRow() - 1, 1).setNumberFormat('₹#,##0');
    }

    syncAccountSummaryRows_(ss, extraAccounts);
    syncCategorySummaryRows_(ss, extraCategories);
    syncSubCategorySummaryRows_(ss, extraSubCats);
    syncPartnerSheetRows_(ss, extraPartners);
    syncUdharSheetRows_(ss, extraUdharParties);
    rebuildMonthlySummary_(ss);

    return jsonOut_({ status: 'ok', count: items.length });
  } finally {
    lock.releaseLock();
  }
}

function buildIdRowMap_(txSheet) {
  var map = {};
  var lastRow = txSheet.getLastRow();
  if (lastRow <= 1) return map;
  var ids = txSheet.getRange(2, 13, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    var id = String(ids[i][0] || '').trim();
    if (id) map[id] = i + 2;
  }
  return map;
}

function deleteRowById_(txSheet, targetId) {
  var lastRow = txSheet.getLastRow();
  if (lastRow <= 1) return;
  var ids = txSheet.getRange(2, 13, lastRow - 1, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0] || '').trim() === targetId) {
      txSheet.deleteRow(i + 2);
    }
  }
}

function migrateTxLayoutIfNeeded_(txSheet) {
  var lastRow = txSheet.getLastRow();
  if (lastRow === 0) return false;
  var lastCol = Math.max(txSheet.getLastColumn(), 13);
  var existingHeaders = txSheet.getRange(1, 1, 1, lastCol).getValues()[0];

  var matchesTarget = true;
  for (var h = 0; h < TX_HEADERS.length; h++) {
    if (String(existingHeaders[h] || '').trim() !== TX_HEADERS[h]) {
      matchesTarget = false;
      break;
    }
  }
  if (matchesTarget) return false;

  var existingFilter = txSheet.getFilter();
  if (existingFilter) {
    existingFilter.remove();
  }

  var colIdx = {};
  for (var c = 0; c < existingHeaders.length; c++) {
    var name = String(existingHeaders[c] || '').trim();
    if (name && colIdx[name] === undefined) {
      colIdx[name] = c;
    }
  }

  if (lastRow > 1) {
    var oldData = txSheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
    var pick = function(row, headerName, fallbackIdx) {
      var idx = colIdx[headerName];
      if (idx !== undefined) return row[idx];
      return fallbackIdx >= 0 && fallbackIdx < row.length ? row[fallbackIdx] : '';
    };
    var remapped = oldData.map(function(r, i) {
      var entryId = String(pick(r, 'Entry_ID', 10) || '').trim();
      if (!entryId) entryId = 'sheet-' + (new Date().getTime()) + '-' + (i + 2);
      var createdAt = pick(r, 'Created_At', 9) || new Date().toISOString();
      return [
        pick(r, 'Date', 0),
        pick(r, 'Type', 1),
        pick(r, 'Category', 2),
        pick(r, 'Sub_Category', 11),
        pick(r, 'Description', 3),
        pick(r, 'Amount', 4),
        pick(r, 'Account', 5),
        pick(r, 'From_Account', 6),
        pick(r, 'To_Account', 7),
        pick(r, 'Payment_Mode', 8) || 'Cash',
        pick(r, 'Bill_No', 12),
        createdAt,
        entryId
      ];
    });
    txSheet.getRange(2, 1, remapped.length, TX_HEADERS.length).setValues(remapped);
    txSheet.getRange(2, 6, remapped.length, 1).setNumberFormat('₹#,##0');
  }

  txSheet.getRange(1, 1, 1, TX_HEADERS.length).setValues([TX_HEADERS]);
  styleHeader_(txSheet, TX_HEADERS.length);
  return true;
}

function getHeadsSummaryRows_() {
  return [
    [
      'Books, Notebooks & Uniform (किताबें व नोटबुक्स)',
      '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Books & Uniform Sale")',
      '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Books & Stationery")',
      '=B2-C2'
    ],
    [
      'Teachers & Staff (टीचर व स्टाफ खर्च)',
      '0',
      '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Teachers & Staff")',
      '=B3-C3'
    ],
    [
      'Student Fees (एडमिशन, ट्यूशन व एग्ज़ाम फीस)',
      '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Admission & Tuition Fees")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Exam & Other Fees")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"School Fund & Fees")',
      '0',
      '=B4-C4'
    ],
    [
      'Transport & Van (वैन फीस बनाम डीजल/खर्च)',
      '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Transport & Van Fees")',
      '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Transport & Fuel")',
      '=B5-C5'
    ],
    [
      'Building, Furniture & Setup (निर्माण व फर्नीचर)',
      '0',
      '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Construction & Hardware")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Furniture & Setup")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Electrical & Electronics")',
      '=B6-C6'
    ],
    [
      'Operations, Bills, Publicity & Events (बिल, प्रचार व अन्य)',
      '0',
      '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Printing & Publicity")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Ground & Maintenance")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Bills, Internet & Rent")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Events & Sports")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Legal & Office")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Refreshment & Guests")+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Staff & General")',
      '=B7-C7'
    ],
    [
      'Custom & Other Categories (अन्य व नई कैटेगरी)',
      '=MAX(0,SUMIF(' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!F:F)-SUM(B2:B7)-SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment")-SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Loan / Udhar Taken"))',
      '=MAX(0,SUMIF(' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!F:F)-SUM(C2:C7)-SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Partner Withdrawal")-SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Loan / Udhar Repaid"))',
      '=B8-C8'
    ]
  ];
}

function setAccountRowFormulas_(accSheet, row, name) {
  accSheet.getRange(row, 1, 1, 6).setValues([[
    name,
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!G:G,A' + row + ')',
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Transfer",' + TX_SHEET + '!I:I,A' + row + ')',
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!G:G,A' + row + ')',
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Transfer",' + TX_SHEET + '!H:H,A' + row + ')',
    '=(B' + row + '+C' + row + ')-(D' + row + '+E' + row + ')'
  ]]);
  accSheet.getRange(row, 2, 1, 5).setNumberFormat('₹#,##0');
  accSheet.getRange(row, 6).setFontWeight('bold');
}

function setCategoryRowFormulas_(catSheet, row, cat) {
  catSheet.getRange(row, 1, 1, 4).setValues([[
    cat,
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,A' + row + ')',
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,A' + row + ')',
    '=COUNTIF(' + TX_SHEET + '!C:C,A' + row + ')'
  ]]);
  catSheet.getRange(row, 2, 1, 2).setNumberFormat('₹#,##0');
}

function setSubCategoryRowFormulas_(subCatSheet, row, cat, sub) {
  subCatSheet.getRange(row, 1, 1, 6).setValues([[
    cat,
    sub,
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,A' + row + ',' + TX_SHEET + '!D:D,B' + row + ')',
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,A' + row + ',' + TX_SHEET + '!D:D,B' + row + ')',
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Udhar",' + TX_SHEET + '!C:C,A' + row + ',' + TX_SHEET + '!D:D,B' + row + ')',
    '=COUNTIFS(' + TX_SHEET + '!C:C,A' + row + ',' + TX_SHEET + '!D:D,B' + row + ')'
  ]]);
  subCatSheet.getRange(row, 3, 1, 3).setNumberFormat('₹#,##0');
}

function setUdharRowFormulas_(udharSheet, row, party) {
  var loanFormula = '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Loan / Udhar Taken",' + TX_SHEET + '!H:H,A' + row + ')';
  var creditFormula = '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Udhar",' + TX_SHEET + '!H:H,A' + row + ')';
  var repaidFormula = '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Loan / Udhar Repaid",' + TX_SHEET + '!I:I,A' + row + ')';
  var remainingFormula = '=(B' + row + '+C' + row + ')-D' + row;
  var countFormula =
    '=COUNTIFS(' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Loan / Udhar Taken",' + TX_SHEET + '!H:H,A' + row + ')' +
    '+COUNTIFS(' + TX_SHEET + '!B:B,"Udhar",' + TX_SHEET + '!H:H,A' + row + ')' +
    '+COUNTIFS(' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Loan / Udhar Repaid",' + TX_SHEET + '!I:I,A' + row + ')';

  udharSheet.getRange(row, 1, 1, 6).setValues([[
    party,
    loanFormula,
    creditFormula,
    repaidFormula,
    remainingFormula,
    countFormula
  ]]);
  udharSheet.getRange(row, 2, 1, 4).setNumberFormat('₹#,##0');
  udharSheet.getRange(row, 5).setFontWeight('bold');
}

function refreshExistingSummaryFormulas_(ss) {
  var accSheet = ss.getSheetByName(ACC_SHEET);
  if (accSheet) {
    accSheet.getRange('A2:B4').setValues([
      ['Total Cash In (कुल आमद)', '=SUMIF(' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!F:F)'],
      ['Total Expense (कुल खर्च)', '=SUMIF(' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!F:F)'],
      ['Net School Balance (कुल शेष)', '=B2-B3']
    ]);
    var accLast = accSheet.getLastRow();
    for (var ar = 7; ar <= accLast; ar++) {
      var aName = String(accSheet.getRange(ar, 1).getValue() || '').trim();
      if (aName) setAccountRowFormulas_(accSheet, ar, aName);
    }
  }

  var catSheet = ss.getSheetByName(CAT_SHEET);
  if (catSheet && catSheet.getLastRow() >= 2) {
    var catLast = catSheet.getLastRow();
    for (var cr = 2; cr <= catLast; cr++) {
      var cName = String(catSheet.getRange(cr, 1).getValue() || '').trim();
      if (cName) setCategoryRowFormulas_(catSheet, cr, cName);
    }
  }

  var subCatSheet = ss.getSheetByName(SUBCAT_SHEET);
  if (subCatSheet && subCatSheet.getLastRow() >= 2) {
    var scLast = subCatSheet.getLastRow();
    for (var sr = 2; sr <= scLast; sr++) {
      var scCat = String(subCatSheet.getRange(sr, 1).getValue() || '').trim();
      var scSub = String(subCatSheet.getRange(sr, 2).getValue() || '').trim();
      if (scCat && scSub) setSubCategoryRowFormulas_(subCatSheet, sr, scCat, scSub);
    }
  }

  var partnerSheet = ss.getSheetByName(PARTNER_SHEET);
  if (partnerSheet && partnerSheet.getLastRow() >= 5) {
    var pLast = partnerSheet.getLastRow();
    for (var pr = 5; pr <= pLast; pr++) {
      var pName = String(partnerSheet.getRange(pr, 1).getValue() || '').trim();
      if (pName) setPartnerRowFormulas_(partnerSheet, pr, pName);
    }
  }

  var udharSheet = ss.getSheetByName(UDHAR_SHEET);
  if (udharSheet && udharSheet.getLastRow() >= 5) {
    var uLast = udharSheet.getLastRow();
    for (var ur = 5; ur <= uLast; ur++) {
      var uName = String(udharSheet.getRange(ur, 1).getValue() || '').trim();
      if (uName) setUdharRowFormulas_(udharSheet, ur, uName);
    }
  }

  var headsSheet = ss.getSheetByName(HEADS_SHEET);
  if (headsSheet) {
    var hRows = getHeadsSummaryRows_();
    headsSheet.getRange(2, 1, hRows.length, 4).setValues(hRows);
    headsSheet.getRange(2, 2, hRows.length, 3).setNumberFormat('₹#,##0');
    headsSheet.getRange(2, 4, hRows.length, 1).setFontWeight('bold');
  }
}

function ensureAllSheets_(ss) {
  var txSheet = ss.getSheetByName(TX_SHEET);
  if (!txSheet) {
    var sheet1 = ss.getSheetByName('Sheet1');
    if (sheet1 && sheet1.getLastRow() === 0) {
      sheet1.setName(TX_SHEET);
      txSheet = sheet1;
    } else {
      txSheet = ss.insertSheet(TX_SHEET);
    }
  }

  var migrated = false;
  if (txSheet.getLastRow() === 0) {
    txSheet.appendRow(TX_HEADERS);
    styleHeader_(txSheet, TX_HEADERS.length);
  } else {
    migrated = migrateTxLayoutIfNeeded_(txSheet);
  }

  var accSheet = ss.getSheetByName(ACC_SHEET);
  if (!accSheet) {
    accSheet = ss.insertSheet(ACC_SHEET);
    accSheet.getRange('A1:B1').setValues([['EVS PUBLIC SCHOOL — OVERVIEW', 'AMOUNT (INR)']]);
    styleHeader_(accSheet, 2);
    accSheet.getRange('A2:B4').setValues([
      ['Total Cash In (कुल आमद)', '=SUMIF(' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!F:F)'],
      ['Total Expense (कुल खर्च)', '=SUMIF(' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!F:F)'],
      ['Net School Balance (कुल शेष)', '=B2-B3']
    ]);
    accSheet.getRange('B2:B4').setNumberFormat('₹#,##0').setFontWeight('bold');

    var accHeaders = ['Account / Person', 'Cash In', 'Transfer In', 'Expense', 'Transfer Out', 'Current Balance'];
    accSheet.getRange(6, 1, 1, accHeaders.length).setValues([accHeaders]);
    accSheet.getRange(6, 1, 1, accHeaders.length)
      .setBackground('#0F5132').setFontColor('#FFFFFF').setFontWeight('bold');
    accSheet.setFrozenRows(6);
  }
  syncAccountSummaryRows_(ss, []);

  var catSheet = ss.getSheetByName(CAT_SHEET);
  if (!catSheet) {
    catSheet = ss.insertSheet(CAT_SHEET);
    var catHeaders = ['Category', 'Total Expense', 'Total Cash In', 'Entries Count'];
    catSheet.appendRow(catHeaders);
    styleHeader_(catSheet, catHeaders.length);
  }
  syncCategorySummaryRows_(ss, []);

  var monSheet = ss.getSheetByName(MON_SHEET);
  if (!monSheet) {
    monSheet = ss.insertSheet(MON_SHEET);
    var monHeaders = ['Month (YYYY-MM)', 'Cash In', 'Expense', 'Net Balance', 'Entries'];
    monSheet.appendRow(monHeaders);
    styleHeader_(monSheet, monHeaders.length);
  }

  var partnerSheet = ss.getSheetByName(PARTNER_SHEET);
  var partnerHeaders = [
    'Partner Name',
    'Invested (₹)',
    'Withdrawn (₹)',
    'Net Capital (₹)',
    'Share (%)',
    'Entries',
    'Gap vs Top Partner (₹)',
    'Share Gap (%)',
    '50-50 Equalizer (₹)'
  ];
  if (!partnerSheet) {
    partnerSheet = ss.insertSheet(PARTNER_SHEET);
    partnerSheet.getRange('A1:B1').setValues([['EVS PUBLIC SCHOOL — PARTNER INVESTMENT', 'TOTAL (INR)']]);
    styleHeader_(partnerSheet, 2);
    partnerSheet.getRange('A2:B2').setValues([[
      'Total Net Partner Capital (कुल पार्टनर निवेश)',
      '=SUM(D5:D50)'
    ]]);
    partnerSheet.getRange('B2').setNumberFormat('₹#,##0').setFontWeight('bold');

    partnerSheet.getRange(4, 1, 1, partnerHeaders.length).setValues([partnerHeaders]);
    partnerSheet.getRange(4, 1, 1, partnerHeaders.length)
      .setBackground('#0F5132').setFontColor('#FFFFFF').setFontWeight('bold');
    partnerSheet.setFrozenRows(4);
  } else {
    var col9Header = String(partnerSheet.getRange(4, 9).getValue() || '').trim();
    if (col9Header !== partnerHeaders[8]) {
      partnerSheet.getRange('A2:B2').setValues([[
        'Total Net Partner Capital (कुल पार्टनर निवेश)',
        '=SUM(D5:D50)'
      ]]);
      partnerSheet.getRange(4, 1, 1, partnerHeaders.length).setValues([partnerHeaders]);
      partnerSheet.getRange(4, 1, 1, partnerHeaders.length)
        .setBackground('#0F5132').setFontColor('#FFFFFF').setFontWeight('bold');
    }
  }
  syncPartnerSheetRows_(ss, []);

  var headsSheet = ss.getSheetByName(HEADS_SHEET);
  if (!headsSheet) {
    headsSheet = ss.insertSheet(HEADS_SHEET);
    headsSheet.getRange('A1:D1').setValues([[
      'School Head · मुख्य मद',
      'Income (आमद)',
      'Expense (खर्च)',
      'Net (आमद - खर्च)'
    ]]);
    styleHeader_(headsSheet, 4);
    var headsRows = getHeadsSummaryRows_();
    headsSheet.getRange(2, 1, headsRows.length, 4).setValues(headsRows);
    headsSheet.getRange(2, 2, headsRows.length, 3).setNumberFormat('₹#,##0');
    headsSheet.getRange(2, 4, headsRows.length, 1).setFontWeight('bold');
  } else if (headsSheet.getLastRow() < 8) {
    var allHeadRows = getHeadsSummaryRows_();
    headsSheet.getRange(2, 1, allHeadRows.length, 4).setValues(allHeadRows);
    headsSheet.getRange(2, 2, allHeadRows.length, 3).setNumberFormat('₹#,##0');
    headsSheet.getRange(2, 4, allHeadRows.length, 1).setFontWeight('bold');
  }

  var udharSheet = ss.getSheetByName(UDHAR_SHEET);
  if (!udharSheet) {
    udharSheet = ss.insertSheet(UDHAR_SHEET);
    udharSheet.getRange('A1:B1').setValues([['EVS PUBLIC SCHOOL — LOAN & UDHAR SUMMARY', 'TOTAL (INR)']]);
    styleHeader_(udharSheet, 2);
    udharSheet.getRange('A2:B2').setValues([[
      'Total Pending Udhar / Loan (कुल उधार बाकी)',
      '=SUM(E5:E200)'
    ]]);
    udharSheet.getRange('B2').setNumberFormat('₹#,##0').setFontWeight('bold');

    var udharHeaders = [
      'Party / Lender Name',
      'Cash Loan Taken (₹)',
      'Credit Bills (₹)',
      'Repaid (₹)',
      'Remaining Pending (₹)',
      'Entries'
    ];
    udharSheet.getRange(4, 1, 1, udharHeaders.length).setValues([udharHeaders]);
    udharSheet.getRange(4, 1, 1, udharHeaders.length)
      .setBackground('#0F5132').setFontColor('#FFFFFF').setFontWeight('bold');
    udharSheet.setFrozenRows(4);
  }
  syncUdharSheetRows_(ss, []);

  var subCatSheet = ss.getSheetByName(SUBCAT_SHEET);
  if (!subCatSheet) {
    subCatSheet = ss.insertSheet(SUBCAT_SHEET);
    var subCatHeaders = ['Category', 'Sub-Category', 'Total Expense (₹)', 'Total Cash In (₹)', 'Udhar Bills (₹)', 'Entries'];
    subCatSheet.appendRow(subCatHeaders);
    styleHeader_(subCatSheet, subCatHeaders.length);
  }
  syncSubCategorySummaryRows_(ss, []);

  // Self-heal summary formulas if existing sheet still references old column E or L
  var overviewFormula = String(accSheet.getRange('B2').getFormula() || '');
  var subCatFormula = subCatSheet.getLastRow() >= 2
    ? String(subCatSheet.getRange(2, 3).getFormula() || '')
    : '';
  if (migrated || overviewFormula.indexOf('!E:E') !== -1 || subCatFormula.indexOf('!L:L') !== -1) {
    refreshExistingSummaryFormulas_(ss);
  }

  return txSheet;
}

function syncAccountSummaryRows_(ss, extraAccounts) {
  var accSheet = ss.getSheetByName(ACC_SHEET);
  if (!accSheet) return;
  var existing = {};
  var lastRow = accSheet.getLastRow();
  if (lastRow >= 7) {
    accSheet.getRange(7, 1, lastRow - 6, 1).getValues().forEach(function(r) {
      if (r[0]) existing[String(r[0]).trim()] = true;
    });
  }
  var all = DEFAULT_PERSONS.concat(extraAccounts || []);
  all.forEach(function(name) {
    if (!name || existing[name]) return;
    existing[name] = true;
    var row = Math.max(accSheet.getLastRow() + 1, 7);
    setAccountRowFormulas_(accSheet, row, name);
  });
}

function syncCategorySummaryRows_(ss, extraCategories) {
  var catSheet = ss.getSheetByName(CAT_SHEET);
  if (!catSheet) return;
  var existing = {};
  var lastRow = catSheet.getLastRow();
  if (lastRow >= 2) {
    catSheet.getRange(2, 1, lastRow - 1, 1).getValues().forEach(function(r) {
      if (r[0]) existing[String(r[0]).trim()] = true;
    });
  }
  var all = DEFAULT_CATEGORIES.concat(extraCategories || []);
  all.forEach(function(cat) {
    if (!cat || existing[cat]) return;
    existing[cat] = true;
    var row = catSheet.getLastRow() + 1;
    setCategoryRowFormulas_(catSheet, row, cat);
  });
}

function setPartnerRowFormulas_(partnerSheet, row, partner) {
  var investedFormula =
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment",' + TX_SHEET + '!H:H,A' + row + ')' +
    '+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment",' + TX_SHEET + '!H:H,"",' + TX_SHEET + '!G:G,A' + row + ')';
  var withdrawnFormula =
    '=SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Partner Withdrawal",' + TX_SHEET + '!H:H,A' + row + ')' +
    '+SUMIFS(' + TX_SHEET + '!F:F,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Partner Withdrawal",' + TX_SHEET + '!H:H,"",' + TX_SHEET + '!G:G,A' + row + ')';
  var netFormula = '=B' + row + '-C' + row;
  var shareFormula = '=IF($B$2>0,D' + row + '/$B$2,0)';
  var countFormula =
    '=COUNTIFS(' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment",' + TX_SHEET + '!H:H,A' + row + ')' +
    '+COUNTIFS(' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment",' + TX_SHEET + '!H:H,"",' + TX_SHEET + '!G:G,A' + row + ')' +
    '+COUNTIFS(' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Partner Withdrawal",' + TX_SHEET + '!H:H,A' + row + ')' +
    '+COUNTIFS(' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,"Partner Withdrawal",' + TX_SHEET + '!H:H,"",' + TX_SHEET + '!G:G,A' + row + ')';
  var gapAmtFormula = '=IF(COUNT($D$5:$D$50)<2,0,IF(D' + row + '=MAX($D$5:$D$50),D' + row + '-LARGE($D$5:$D$50,2),D' + row + '-MAX($D$5:$D$50)))';
  var gapPctFormula = '=IF(COUNT($E$5:$E$50)<2,0,IF(E' + row + '=MAX($E$5:$E$50),E' + row + '-LARGE($E$5:$E$50,2),E' + row + '-MAX($E$5:$E$50)))';
  var eqFormula = '=IF(G' + row + '<0,ABS(G' + row + ')/2,0)';

  partnerSheet.getRange(row, 1, 1, 9).setValues([[
    partner,
    investedFormula,
    withdrawnFormula,
    netFormula,
    shareFormula,
    countFormula,
    gapAmtFormula,
    gapPctFormula,
    eqFormula
  ]]);
  partnerSheet.getRange(row, 2, 1, 3).setNumberFormat('₹#,##0');
  partnerSheet.getRange(row, 4).setFontWeight('bold');
  partnerSheet.getRange(row, 5).setNumberFormat('0.0%').setFontWeight('bold');
  partnerSheet.getRange(row, 7).setNumberFormat('+₹#,##0;-₹#,##0;₹0').setFontWeight('bold');
  partnerSheet.getRange(row, 8).setNumberFormat('+0.0%;-0.0%;0.0%').setFontWeight('bold');
  partnerSheet.getRange(row, 9).setNumberFormat('₹#,##0').setFontWeight('bold');
}

function syncPartnerSheetRows_(ss, extraPartners) {
  var partnerSheet = ss.getSheetByName(PARTNER_SHEET);
  if (!partnerSheet) return;
  var existing = {};
  var lastRow = partnerSheet.getLastRow();
  if (lastRow >= 5) {
    partnerSheet.getRange(5, 1, lastRow - 4, 1).getValues().forEach(function(r) {
      if (r[0]) existing[String(r[0]).trim()] = true;
    });
  }
  var all = DEFAULT_PARTNERS.concat(extraPartners || []);
  all.forEach(function(partner) {
    if (!partner || existing[partner]) return;
    existing[partner] = true;
    var row = Math.max(partnerSheet.getLastRow() + 1, 5);
    setPartnerRowFormulas_(partnerSheet, row, partner);
  });
}

function syncUdharSheetRows_(ss, extraParties) {
  var udharSheet = ss.getSheetByName(UDHAR_SHEET);
  if (!udharSheet || !extraParties || extraParties.length === 0) return;
  var existing = {};
  var lastRow = udharSheet.getLastRow();
  if (lastRow >= 5) {
    udharSheet.getRange(5, 1, lastRow - 4, 1).getValues().forEach(function(r) {
      if (r[0]) existing[String(r[0]).trim()] = true;
    });
  }
  extraParties.forEach(function(party) {
    if (!party || existing[party]) return;
    existing[party] = true;
    var row = Math.max(udharSheet.getLastRow() + 1, 5);
    setUdharRowFormulas_(udharSheet, row, party);
  });
}

function syncSubCategorySummaryRows_(ss, extraSubCats) {
  var subCatSheet = ss.getSheetByName(SUBCAT_SHEET);
  if (!subCatSheet || !extraSubCats || extraSubCats.length === 0) return;
  var existing = {};
  var lastRow = subCatSheet.getLastRow();
  if (lastRow >= 2) {
    subCatSheet.getRange(2, 1, lastRow - 1, 2).getValues().forEach(function(r) {
      var k = String(r[0] || '').trim() + '|||' + String(r[1] || '').trim();
      if (r[0] || r[1]) existing[k] = true;
    });
  }
  extraSubCats.forEach(function(pair) {
    if (!pair || !pair.cat || !pair.sub) return;
    var key = pair.cat + '|||' + pair.sub;
    if (existing[key]) return;
    existing[key] = true;
    var row = subCatSheet.getLastRow() + 1;
    setSubCategoryRowFormulas_(subCatSheet, row, pair.cat, pair.sub);
  });
}

function rebuildMonthlySummary_(ss) {
  var txSheet = ss.getSheetByName(TX_SHEET);
  var monSheet = ss.getSheetByName(MON_SHEET);
  if (!txSheet || !monSheet) return;

  var lastRow = txSheet.getLastRow();
  if (monSheet.getLastRow() > 1) {
    monSheet.getRange(2, 1, monSheet.getLastRow() - 1, 5).clearContent();
  }
  if (lastRow <= 1) return;

  var rows = txSheet.getRange(2, 1, lastRow - 1, 6).getValues();
  var map = {};
  rows.forEach(function(r) {
    var d = r[0] instanceof Date
      ? Utilities.formatDate(r[0], Session.getScriptTimeZone(), 'yyyy-MM')
      : String(r[0]).slice(0, 7);
    if (!d) return;
    if (!map[d]) map[d] = { inAmt: 0, outAmt: 0, count: 0 };
    var amt = Number(r[5]) || 0;
    if (r[1] === 'Cash In') map[d].inAmt += amt;
    if (r[1] === 'Expense') map[d].outAmt += amt;
    map[d].count++;
  });

  var months = Object.keys(map).sort().reverse();
  if (months.length === 0) return;

  var out = months.map(function(m) {
    var s = map[m];
    return [m, s.inAmt, s.outAmt, s.inAmt - s.outAmt, s.count];
  });
  monSheet.getRange(2, 1, out.length, 5).setValues(out);
  monSheet.getRange(2, 2, out.length, 3).setNumberFormat('₹#,##0');
}

function styleHeader_(sheet, cols) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, cols)
    .setBackground('#0F5132')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}`;
