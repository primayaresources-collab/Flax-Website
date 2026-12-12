/**
 * Flax Hair Studio booking sheet.
 * Keeps a list of bookings and allows at most CAP bookings per hour.
 * Deploy: Extensions > Apps Script in a Google Sheet, paste this file, Deploy > New deployment > Web app,
 * Execute as: Me, Who has access: Anyone. Copy the web app URL into js/config.js (bookingApi).
 */
const CAP = 3;              // bookings allowed per hour
const SHEET = 'Bookings';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(['Created', 'Date', 'Time', 'Name', 'Phone', 'Services', 'Total (RM)', 'Notes', 'Status']);
    sh.getRange('B:C').setNumberFormat('@');
    sh.setFrozenRows(1);
  }
  return sh;
}

// Count active bookings per hour ("12", "13", ...) for one date. Set Status to "cancelled" to free a slot.
function counts_(date) {
  const rows = sheet_().getDataRange().getDisplayValues().slice(1);
  const out = {};
  rows.forEach(r => {
    if (r[1] === date && String(r[8]).toLowerCase() !== 'cancelled') {
      const h = String(r[2]).slice(0, 2);
      out[h] = (out[h] || 0) + 1;
    }
  });
  return out;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const date = String((e.parameter || {}).date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json_({ counts: {}, cap: CAP });
  return json_({ counts: counts_(date), cap: CAP });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const b = JSON.parse(e.postData.contents);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !/^\d{2}:\d{2}$/.test(b.time) || !b.name || !b.phone) {
      return json_({ ok: false, error: 'invalid' });
    }
    const h = b.time.slice(0, 2);
    if ((counts_(b.date)[h] || 0) >= CAP) return json_({ ok: false, full: true });
    sheet_().appendRow([new Date(), b.date, b.time, String(b.name).slice(0, 80), String(b.phone).slice(0, 20),
      String(b.items || '').slice(0, 300), Number(b.total) || 0, String(b.note || '').slice(0, 300), 'booked']);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
