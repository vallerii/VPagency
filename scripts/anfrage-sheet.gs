/**
 * Google Apps Script: writes every website request into this Google Sheet.
 *
 * Setup (once, about 5 minutes):
 * 1. Create a Google Sheet "Anfragen VP agency".
 * 2. Extensions → Apps Script, paste this file, save.
 * 3. Project settings → Script properties: add SECRET with a long random value
 *    (the same value goes into SHEET_WEBHOOK_SECRET on Vercel).
 * 4. Deploy → New deployment → type "Web app", execute as "Me",
 *    access "Anyone". Copy the web app URL into SHEET_WEBHOOK_URL on Vercel.
 *
 * Columns Status, Beratung, Projekt and Notiz are for the team: fill them by
 * hand to count requests → consultations → paid projects per door and source.
 */
const HEADERS = ['Eingang', 'Name', 'Telefon', 'E-Mail', 'Typ', 'Anliegen', 'Seite', 'Tür', 'Quelle', 'Referrer', 'Dateien', 'Status', 'Beratung', 'Projekt', 'Notiz'];

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (secret && data.secret !== secret) {
    return ContentService.createTextOutput('forbidden');
  }
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  sheet.appendRow([data.at, data.name, data.phone, data.email, data.entry, data.what, data.page, data.door, data.source, data.referrer, data.files, 'neu', '', '', '']);
  return ContentService.createTextOutput('ok');
}
