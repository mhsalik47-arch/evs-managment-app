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
  {
    id: 'Partner Investment',
    en: 'Partner Investment',
    hi: 'पार्टनर निवेश (पार्टनर द्वारा लगाया पैसा)',
    shortEn: 'Partner Investment',
    shortHi: 'पार्टनर निवेश',
    forTypes: ['Cash In'],
  },
];

export const TRANSFER_CATEGORY = 'Transfer / Settlement';
export const PARTNER_INVESTMENT_CATEGORY = 'Partner Investment';

export const QUICK_DESCRIPTIONS: Record<string, string[]> = {
  'Cash In': [
    'Partner Capital Investment',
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

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `// EVS PUBLIC SCHOOL — 2-Way Sync + Auto-Creating Google Sheets Script
// App <-> Google Sheet दोनों तरफ से Update, Add और Delete अपने-आप सिंक होंगे!

var TX_SHEET = 'Transactions';
var ACC_SHEET = 'Account_Summary';
var CAT_SHEET = 'Category_Summary';
var MON_SHEET = 'Monthly_Summary';
var PARTNER_SHEET = 'Partner_Investment';

var TX_HEADERS = [
  'Date', 'Type', 'Category', 'Description', 'Amount',
  'Account', 'From_Account', 'To_Account', 'Payment_Mode', 'Created_At', 'Entry_ID'
];

var DEFAULT_PERSONS = ['School Cash', 'Online / Bank', 'Salik', 'Mujahir Sir'];
var DEFAULT_PARTNERS = ['Salik', 'Mujahir Sir'];
var DEFAULT_CATEGORIES = [
  'Construction & Hardware',
  'Electrical & Electronics',
  'Printing & Publicity',
  'Ground & Maintenance',
  'Legal & Office',
  'Refreshment & Guests',
  'Staff & General',
  'School Fund & Fees',
  'Partner Investment'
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

    if (lastRow > 1) {
      var values = txSheet.getRange(2, 1, lastRow - 1, 11).getValues();
      var dirty = false;

      for (var i = 0; i < values.length; i++) {
        var r = values[i];
        // Skip completely blank rows
        if (!r[0] && !r[1] && !r[3] && !r[4]) continue;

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

        var createdAt = r[9] instanceof Date
          ? r[9].toISOString()
          : (r[9] ? String(r[9]) : new Date().toISOString());
        if (!r[9]) {
          values[i][9] = createdAt;
          dirty = true;
        }

        // Auto-assign Entry_ID for rows manually added inside Google Sheets
        var entryId = r[10] ? String(r[10]).trim() : '';
        if (!entryId) {
          entryId = 'sheet-' + (new Date().getTime()) + '-' + (i + 2);
          values[i][10] = entryId;
          dirty = true;
        }

        var typeVal = String(r[1] || 'Expense').trim();
        var catVal = String(r[2] || (typeVal === 'Transfer' ? 'Transfer / Settlement' : 'Staff & General')).trim();
        var descVal = String(r[3] || '').trim();
        var amtVal = Number(r[4]) || 0;
        var accVal = String(r[5] || '').trim();
        var fromVal = String(r[6] || '').trim();
        var toVal = String(r[7] || '').trim();
        var modeVal = String(r[8] || 'Cash').trim() === 'Online' ? 'Online' : 'Cash';

        [accVal, fromVal, toVal].forEach(function(a) {
          if (a && extraAccounts.indexOf(a) === -1) extraAccounts.push(a);
        });
        if (catVal && catVal !== 'Transfer / Settlement' && extraCategories.indexOf(catVal) === -1) {
          extraCategories.push(catVal);
        }
        if (typeVal === 'Cash In' && catVal === 'Partner Investment') {
          var pName = fromVal || accVal;
          if (pName && pName !== 'School Cash' && pName !== 'Online / Bank' && extraPartners.indexOf(pName) === -1) {
            extraPartners.push(pName);
          }
        }

        rows.push({
          Date: dateStr,
          Type: typeVal,
          Category: catVal,
          Description: descVal,
          Amount: amtVal,
          Account: accVal,
          From_Account: fromVal,
          To_Account: toVal,
          Payment_Mode: modeVal,
          Created_At: createdAt,
          Entry_ID: entryId
        });
      }

      if (dirty) {
        txSheet.getRange(2, 1, lastRow - 1, 11).setValues(values);
      }
    }

    syncAccountSummaryRows_(ss, extraAccounts);
    syncCategorySummaryRows_(ss, extraCategories);
    syncPartnerSheetRows_(ss, extraPartners);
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

    items.forEach(function(item) {
      var id = String(item.Entry_ID || item.id || '').trim();
      var rowValues = [
        item.Date || '',
        item.Type || 'Expense',
        item.Category || '',
        item.Description || '',
        Number(item.Amount) || 0,
        item.Account || '',
        item.From_Account || '',
        item.To_Account || '',
        item.Payment_Mode || 'Cash',
        item.Created_At || new Date().toISOString(),
        id || ('app-' + new Date().getTime())
      ];

      if (id && idToRow[id]) {
        txSheet.getRange(idToRow[id], 1, 1, 11).setValues([rowValues]);
      } else {
        txSheet.appendRow(rowValues);
        idToRow[rowValues[10]] = txSheet.getLastRow();
      }

      [item.Account, item.From_Account, item.To_Account].forEach(function(a) {
        if (a && extraAccounts.indexOf(a) === -1) extraAccounts.push(a);
      });
      if (item.Category && item.Category !== 'Transfer / Settlement' && extraCategories.indexOf(item.Category) === -1) {
        extraCategories.push(item.Category);
      }
      if (item.Type === 'Cash In' && item.Category === 'Partner Investment') {
        var pName = String(item.From_Account || item.Account || '').trim();
        if (pName && pName !== 'School Cash' && pName !== 'Online / Bank' && extraPartners.indexOf(pName) === -1) {
          extraPartners.push(pName);
        }
      }
    });

    if (txSheet.getLastRow() > 1) {
      txSheet.getRange(2, 5, txSheet.getLastRow() - 1, 1).setNumberFormat('₹#,##0');
    }

    syncAccountSummaryRows_(ss, extraAccounts);
    syncCategorySummaryRows_(ss, extraCategories);
    syncPartnerSheetRows_(ss, extraPartners);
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
  var ids = txSheet.getRange(2, 11, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    var id = String(ids[i][0] || '').trim();
    if (id) map[id] = i + 2;
  }
  return map;
}

function deleteRowById_(txSheet, targetId) {
  var lastRow = txSheet.getLastRow();
  if (lastRow <= 1) return;
  var ids = txSheet.getRange(2, 11, lastRow - 1, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0] || '').trim() === targetId) {
      txSheet.deleteRow(i + 2);
    }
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
  if (txSheet.getLastRow() === 0) {
    txSheet.appendRow(TX_HEADERS);
    styleHeader_(txSheet, TX_HEADERS.length);
  } else if (txSheet.getLastColumn() < 11) {
    txSheet.getRange(1, 11).setValue('Entry_ID')
      .setBackground('#0F5132').setFontColor('#FFFFFF').setFontWeight('bold');
  }

  var accSheet = ss.getSheetByName(ACC_SHEET);
  if (!accSheet) {
    accSheet = ss.insertSheet(ACC_SHEET);
    accSheet.getRange('A1:B1').setValues([['EVS PUBLIC SCHOOL — OVERVIEW', 'AMOUNT (INR)']]);
    styleHeader_(accSheet, 2);
    accSheet.getRange('A2:B4').setValues([
      ['Total Cash In (कुल आमद)', '=SUMIF(' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!E:E)'],
      ['Total Expense (कुल खर्च)', '=SUMIF(' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!E:E)'],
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
  if (!partnerSheet) {
    partnerSheet = ss.insertSheet(PARTNER_SHEET);
    partnerSheet.getRange('A1:B1').setValues([['EVS PUBLIC SCHOOL — PARTNER INVESTMENT', 'TOTAL (INR)']]);
    styleHeader_(partnerSheet, 2);
    partnerSheet.getRange('A2:B2').setValues([[
      'Total Partner Capital (कुल पार्टनर निवेश)',
      '=SUMIFS(' + TX_SHEET + '!E:E,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment")'
    ]]);
    partnerSheet.getRange('B2').setNumberFormat('₹#,##0').setFontWeight('bold');

    var partnerHeaders = ['Partner Name', 'Total Invested (₹)', 'Share (%)', 'Entries', 'Equal Share Diff'];
    partnerSheet.getRange(4, 1, 1, partnerHeaders.length).setValues([partnerHeaders]);
    partnerSheet.getRange(4, 1, 1, partnerHeaders.length)
      .setBackground('#0F5132').setFontColor('#FFFFFF').setFontWeight('bold');
    partnerSheet.setFrozenRows(4);
  }
  syncPartnerSheetRows_(ss, []);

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
    accSheet.getRange(row, 1, 1, 6).setValues([[
      name,
      '=SUMIFS(' + TX_SHEET + '!E:E,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!F:F,A' + row + ')',
      '=SUMIFS(' + TX_SHEET + '!E:E,' + TX_SHEET + '!B:B,"Transfer",' + TX_SHEET + '!H:H,A' + row + ')',
      '=SUMIFS(' + TX_SHEET + '!E:E,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!F:F,A' + row + ')',
      '=SUMIFS(' + TX_SHEET + '!E:E,' + TX_SHEET + '!B:B,"Transfer",' + TX_SHEET + '!G:G,A' + row + ')',
      '=(B' + row + '+C' + row + ')-(D' + row + '+E' + row + ')'
    ]]);
    accSheet.getRange(row, 2, 1, 5).setNumberFormat('₹#,##0');
    accSheet.getRange(row, 6).setFontWeight('bold');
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
    catSheet.getRange(row, 1, 1, 4).setValues([[
      cat,
      '=SUMIFS(' + TX_SHEET + '!E:E,' + TX_SHEET + '!B:B,"Expense",' + TX_SHEET + '!C:C,A' + row + ')',
      '=SUMIFS(' + TX_SHEET + '!E:E,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,A' + row + ')',
      '=COUNTIF(' + TX_SHEET + '!C:C,A' + row + ')'
    ]]);
    catSheet.getRange(row, 2, 1, 2).setNumberFormat('₹#,##0');
  });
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
    var investedFormula =
      '=SUMIFS(' + TX_SHEET + '!E:E,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment",' + TX_SHEET + '!G:G,A' + row + ')' +
      '+SUMIFS(' + TX_SHEET + '!E:E,' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment",' + TX_SHEET + '!G:G,"",' + TX_SHEET + '!F:F,A' + row + ')';
    var countFormula =
      '=COUNTIFS(' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment",' + TX_SHEET + '!G:G,A' + row + ')' +
      '+COUNTIFS(' + TX_SHEET + '!B:B,"Cash In",' + TX_SHEET + '!C:C,"Partner Investment",' + TX_SHEET + '!G:G,"",' + TX_SHEET + '!F:F,A' + row + ')';
    partnerSheet.getRange(row, 1, 1, 5).setValues([[
      partner,
      investedFormula,
      '=IF($B$2>0,B' + row + '/$B$2,0)',
      countFormula,
      '=IF(COUNTA($A$5:$A$50)>0,B' + row + '-($B$2/COUNTA($A$5:$A$50)),0)'
    ]]);
    partnerSheet.getRange(row, 2).setNumberFormat('₹#,##0').setFontWeight('bold');
    partnerSheet.getRange(row, 3).setNumberFormat('0.0%').setFontWeight('bold');
    partnerSheet.getRange(row, 5).setNumberFormat('+₹#,##0;-₹#,##0;₹0');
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

  var rows = txSheet.getRange(2, 1, lastRow - 1, 5).getValues();
  var map = {};
  rows.forEach(function(r) {
    var d = r[0] instanceof Date
      ? Utilities.formatDate(r[0], Session.getScriptTimeZone(), 'yyyy-MM')
      : String(r[0]).slice(0, 7);
    if (!d) return;
    if (!map[d]) map[d] = { inAmt: 0, outAmt: 0, count: 0 };
    var amt = Number(r[4]) || 0;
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
