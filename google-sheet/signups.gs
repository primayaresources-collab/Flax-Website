/**
 * Flax Hair Studio — save website sign-ups to this Google Sheet.
 *
 * Setup (one time):
 * 1. Go to script.google.com > New project (or open the Sheet > Extensions > Apps Script).
 * 2. Delete what is there, paste this whole file, and click Save. SHEET_ID below points at the Sheet.
 * 3. Put the website's Google Client ID in CLIENT_ID below (same value as googleClientId in js/config.js).
 * 4. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Click Deploy and allow access.
 * 5. Copy the Web app URL (ends in /exec) into signupSheetUrl in js/config.js.
 *
 * Each Google sign-up on the website adds one row. A customer who signs in again
 * is not added twice: their "Last sign-in" and "Sign-ins" are updated instead.
 */

// Same Google OAuth Client ID as googleClientId in js/config.js.
const CLIENT_ID = '927223107100-lg5g7av25vjh1jgjgbloun8cfsgom0ql.apps.googleusercontent.com';

// The "Flax sign-ups" Google Sheet (the long id in its link). Leave empty only if this script
// was opened from the Sheet itself (Extensions > Apps Script).
const SHEET_ID = '1oT7Ppydv4HYrFDAbqtZjncfqAdwOlT4uPU2MafPxYVE';

const SHEET_NAME = 'Sign ups';
const HEADERS = ['First sign-up', 'Name', 'Email', 'Last sign-in', 'Sign-ins', 'Page'];

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const user = verifyGoogleToken_(data.credential);
    saveSignup_(user, String(data.page || '').slice(0, 200));
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

// Visiting the Web app URL in a browser shows this, so you can check it is live.
function doGet() {
  return json_({ ok: true, service: 'Flax sign-ups' });
}

// Asks Google to check the sign-in token, so only real Google sign-ups get saved.
function verifyGoogleToken_(token) {
  if (!token) throw new Error('Missing sign-in token');
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Sign-in token not valid');
  const p = JSON.parse(res.getContentText());
  if (CLIENT_ID && p.aud !== CLIENT_ID) throw new Error('Sign-in token is for another website');
  if (p.iss !== 'accounts.google.com' && p.iss !== 'https://accounts.google.com') throw new Error('Sign-in token not from Google');
  if (!p.email) throw new Error('No email in sign-in token');
  return { name: p.name || p.given_name || '', email: String(p.email).toLowerCase() };
}

function saveSignup_(user, page) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    const now = new Date();
    const last = sheet.getLastRow();
    if (last > 1) {
      const emails = sheet.getRange(2, 3, last - 1, 1).getValues();
      for (let i = 0; i < emails.length; i++) {
        if (String(emails[i][0]).toLowerCase() === user.email) {
          const row = i + 2;
          const count = Number(sheet.getRange(row, 5).getValue()) || 1;
          sheet.getRange(row, 2).setValue(safe_(user.name));
          sheet.getRange(row, 4, 1, 2).setValues([[now, count + 1]]);
          return;
        }
      }
    }
    sheet.appendRow([now, safe_(user.name), safe_(user.email), now, 1, safe_(page)]);
  } finally {
    lock.releaseLock();
  }
}

function getSheet_() {
  const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

// Stops a name like "=HYPERLINK(...)" from running as a formula in the Sheet.
function safe_(v) {
  const s = String(v == null ? '' : v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
