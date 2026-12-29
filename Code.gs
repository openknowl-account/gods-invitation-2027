/**
 * Google Apps Script backend for GOD'S INVITATION 2027
 * 1. Create a new Google Spreadsheet.
 * 2. Extensions > Apps Script, paste this file.
 * 3. Set SPREADSHEET_ID below to the new spreadsheet ID.
 * 4. Deploy > New deployment > Web app; Execute as: Me; access: Anyone.
 */
const SPREADSHEET_ID = '1GWB34ZokMhOjQbJ-wp8CjB55R4BUPHw10qRdGDJnCJY';
const SHEET_NAME = '응답';
const HEADERS = ['제출일시', '이름', '기수', '국', '그룹', '순', '하나님께 드리는 믿음의 답장'];

function doPost(e) {
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([
      new Date(),
      clean_(payload.name),
      clean_(payload.cohort),
      clean_(payload.department),
      clean_(payload.group),
      clean_(payload.smallGroup),
      clean_(payload.faithLetter)
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  }
}

function clean_(value) {
  return String(value == null ? '' : value).trim().slice(0, 5000);
}

function doGet() {
  return ContentService.createTextOutput('GOD\'S INVITATION endpoint is ready.');
}
