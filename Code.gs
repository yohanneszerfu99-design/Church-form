// ============================================================
//  Calgary Kidanemehret Ethiopian Orthodox Tewahdo Church
//  Google Apps Script Backend — 3 Worksheets + Email Alerts
//
//  SETUP:
//  1. Open your Google Spreadsheet → Extensions → Apps Script
//  2. Paste this entire file, replacing any existing code
//  3. Deploy → New deployment → Web App
//     Execute as: Me  |  Who has access: Anyone
//  4. Copy the Web App URL into form.html
// ============================================================

const NOTIFY_EMAIL = Session.getActiveUser().getEmail();
// Or hardcode: const NOTIFY_EMAIL = 'church@example.com';

// ── Sheet names (tabs) ──────────────────────────────────────
const SHEETS = {
  membership:  'Membership Requests',
  baptism:     'Baptism Requests',
  certificate: 'Baptism Certificate Requests',
};

// ── Column definitions per sheet ───────────────────────────
const COLUMNS = {
  membership: [
    'Timestamp', 'First Name', 'Last Name', 'Email', 'Phone',
    'Baptism Name', 'Godfather/Godmother', 'Gender',
    'Country of Birth', 'Nationality', 'Date of Birth',
    'Baptizing Church', 'Baptizing Priest',
  ],
  baptism: [
    'Timestamp', 'First Name', 'Last Name', 'Email', 'Phone',
    'Child Name', 'Father\'s Name', 'Mother\'s Name',
    'Godfather/Godmother', 'Gender',
    'Country of Birth', 'Nationality', 'Date of Birth',
    'Baptizing Church', 'Baptizing Priest',
  ],
  certificate: [
    'Timestamp', 'First Name', 'Last Name', 'Email', 'Phone',
    'Child Name', 'Father\'s First Name', 'Father\'s Last Name',
    'Mother\'s First Name', 'Mother\'s Last Name',
    'Godfather/Godmother', 'Gender',
    'Country of Birth', 'Nationality', 'Date of Birth',
    'Date of Baptism', 'Baptizing Church', 'Baptizing Priest',
  ],
};

// ── Row builders ────────────────────────────────────────────
function buildRow(type, data, ts) {
  if (type === 'membership') return [
    ts, data.first_name, data.last_name, data.email, data.phone,
    data.baptism_name, data.godparent, data.gender,
    data.country_birth, data.nationality, data.dob,
    data.church, data.priest,
  ];
  if (type === 'baptism') return [
    ts, data.first_name, data.last_name, data.email, data.phone,
    data.child_name, data.father_name, data.mother_name,
    data.godparent, data.gender,
    data.country_birth, data.nationality, data.dob,
    data.church, data.priest,
  ];
  if (type === 'certificate') return [
    ts, data.first_name, data.last_name, data.email, data.phone,
    data.child_name, data.father_first, data.father_last,
    data.mother_first, data.mother_last,
    data.godparent, data.gender,
    data.country_birth, data.nationality, data.dob,
    data.date_baptism, data.church, data.priest,
  ];
}

// ── Entry point ─────────────────────────────────────────────
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const type = data.service_type;
    if (!SHEETS[type]) throw new Error('Unknown service type: ' + type);
    const ts = new Date().toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' });
    appendToSheet(type, data, ts);
    sendNotification(type, data, ts);
    return ContentService.createTextOutput(JSON.stringify({ status: 'ok' })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.message })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput('Kidanemehret Church form endpoint is running ✓');
}

// ── Sheet writer ─────────────────────────────────────────────
function appendToSheet(type, data, ts) {
  const ss        = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = SHEETS[type];
  let   sheet     = ss.getSheetByName(sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    const cols = COLUMNS[type];
    sheet.appendRow(cols);

    // Style header
    const header = sheet.getRange(1, 1, 1, cols.length);
    header.setBackground('#1c1a14');
    header.setFontColor('#c9a84c');
    header.setFontWeight('bold');
    header.setFontSize(10);
    sheet.setFrozenRows(1);

    // Column widths
    const widths = { membership: [170,110,110,200,130,140,180,80,130,120,110,160,160], baptism: [170,110,110,200,130,140,160,160,180,80,130,120,110,160,160], certificate: [170,110,110,200,130,140,110,110,110,110,180,80,130,120,110,110,160,160] };
    (widths[type] || []).forEach((w, i) => sheet.setColumnWidth(i + 1, w));
  }

  const row = buildRow(type, data, ts);
  sheet.appendRow(row);

  // Alternate row shading
  const lastRow = sheet.getLastRow();
  if (lastRow % 2 === 0) {
    sheet.getRange(lastRow, 1, 1, COLUMNS[type].length).setBackground('#fdf9f0');
  }
}

// ── Email notification ────────────────────────────────────────
const SERVICE_LABELS = {
  membership:  'Membership Request',
  baptism:     'Baptism Request',
  certificate: 'Baptism Certificate Request',
};

function buildEmailRows(type, data) {
  const rows = [];
  const add = (label, val) => { if (val) rows.push([label, val]); };

  add('Submitted By', `${data.first_name || ''} ${data.last_name || ''}`.trim());
  add('Email',        data.email);
  add('Phone',        data.phone);

  if (type === 'membership') {
    add('Baptism Name',        data.baptism_name);
    add('Godfather/Godmother', data.godparent);
    add('Gender',              data.gender);
    add('Country of Birth',    data.country_birth);
    add('Nationality',         data.nationality);
    add('Date of Birth',       data.dob);
    add('Baptizing Church',    data.church);
    add('Baptizing Priest',    data.priest);
  }
  if (type === 'baptism') {
    add('Child Name',          data.child_name);
    add("Father's Name",       data.father_name);
    add("Mother's Name",       data.mother_name);
    add('Godfather/Godmother', data.godparent);
    add('Gender',              data.gender);
    add('Country of Birth',    data.country_birth);
    add('Nationality',         data.nationality);
    add('Date of Birth',       data.dob);
    add('Baptizing Church',    data.church);
    add('Baptizing Priest',    data.priest);
  }
  if (type === 'certificate') {
    add('Child Name',          data.child_name);
    add("Father's First Name", data.father_first);
    add("Father's Last Name",  data.father_last);
    add("Mother's First Name", data.mother_first);
    add("Mother's Last Name",  data.mother_last);
    add('Godfather/Godmother', data.godparent);
    add('Gender',              data.gender);
    add('Country of Birth',    data.country_birth);
    add('Nationality',         data.nationality);
    add('Date of Birth',       data.dob);
    add('Date of Baptism',     data.date_baptism);
    add('Baptizing Church',    data.church);
    add('Baptizing Priest',    data.priest);
  }
  return rows;
}

function sendNotification(type, data, ts) {
  const label   = SERVICE_LABELS[type];
  const name    = `${data.first_name || ''} ${data.last_name || ''}`.trim() || 'Unknown';
  const subject = `[Church Form] New ${label} — ${name}`;
  const rows    = buildEmailRows(type, data);

  const tableRows = rows.map(([k, v]) =>
    `<tr><td style="padding:8px 12px;color:#7a7260;font-size:13px;width:42%;border-bottom:1px solid #f0ede5;">${k}</td>` +
    `<td style="padding:8px 12px;color:#1c1a14;font-size:13px;border-bottom:1px solid #f0ede5;">${v || ''}</td></tr>`
  ).join('');

  const html = `
<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:20px;background:#f5f0e5;font-family:'Helvetica Neue',Arial,sans-serif;">
<div style="max-width:540px;margin:0 auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.08);">
  <div style="background:#1c1a14;padding:28px 32px;">
    <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#c9a84c;">Calgary Kidanemehret</p>
    <h1 style="margin:0;font-size:20px;color:#f5eedc;font-weight:600;">New ${label}</h1>
    <p style="margin:6px 0 0;font-size:12px;color:rgba(245,238,220,0.5);">${ts}</p>
  </div>
  <div style="padding:24px 32px;">
    <table style="width:100%;border-collapse:collapse;">${tableRows}</table>
  </div>
  <div style="padding:16px 32px;background:#fdf9f0;border-top:1px solid #ede8d9;">
    <p style="margin:0;font-size:11px;color:#b5ae9a;">Open Google Sheets to view the <strong>${SHEETS[type]}</strong> tab for all submissions.</p>
  </div>
</div>
</body></html>`;

  MailApp.sendEmail({ to: NOTIFY_EMAIL, subject: subject, htmlBody: html, noReply: true });
}
