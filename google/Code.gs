// Paste into a standalone Google Apps Script project. Run setup once as the owner.
const headers = ["Received", "Full name", "Email", "WhatsApp", "Branch", "Year",
  "Roll number", "Registration number", "Receipt", "Submission ID"];

function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SHEET_ID")) {
    const book = SpreadsheetApp.create("ML Efficient 4.0 Registrations");
    book.setSpreadsheetTimeZone("Asia/Kolkata");
    const sheet = book.getSheets()[0];
    sheet.setName("Registrations");
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange("A1:J1").setBackground("#09233b").setFontColor("#ffffff").setFontWeight("bold");
    sheet.setColumnWidths(1, 10, 170);
    sheet.setColumnWidth(3, 260);
    sheet.setColumnWidth(9, 260);
    props.setProperty("SHEET_ID", book.getId());
  }
  if (!props.getProperty("FOLDER_ID")) {
    const folder = DriveApp.createFolder("ML Efficient 4.0 Payment Receipts");
    props.setProperty("FOLDER_ID", folder.getId());
  }
  if (!props.getProperty("REGISTRATION_SCRIPT_KEY")) {
    props.setProperty("REGISTRATION_SCRIPT_KEY", Utilities.getUuid() + Utilities.getUuid());
  }
  console.log("Spreadsheet: " + SpreadsheetApp.openById(props.getProperty("SHEET_ID")).getUrl());
  console.log("Receipts: " + DriveApp.getFolderById(props.getProperty("FOLDER_ID")).getUrl());
}

function reply(saved) {
  return ContentService.createTextOutput(JSON.stringify({ saved })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(event) {
  const props = PropertiesService.getScriptProperties();
  const secret = props.getProperty("REGISTRATION_SCRIPT_KEY");
  try {
    const data = JSON.parse(event.postData.contents);
    if (!secret || data.key !== secret || !/^[a-f0-9-]{36}$/i.test(data.id)) return reply(false);
    const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[data.type];
    if (!ext || !data.image || data.image.length > 4194304) return reply(false);
    const values = ["name", "email", "whatsapp", "branch", "year", "rollNumber", "registrationNumber"]
      .map(key => data.fields[key]);
    if (values.some(v => typeof v !== "string" || !v.trim() || v.length > 150)) return reply(false);
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) return reply(false);
    try {
      const sheet = SpreadsheetApp.openById(props.getProperty("SHEET_ID")).getSheetByName("Registrations");
      const last = sheet.getLastRow();
      if (last > 1 && sheet.getRange(2, 10, last - 1, 1).createTextFinder(data.id).matchEntireCell(true).findNext()) {
        return reply(true);
      }
      const folder = DriveApp.getFolderById(props.getProperty("FOLDER_ID"));
      const name = data.id + "." + ext;
      const files = folder.getFilesByName(name);
      const file = files.hasNext() ? files.next() :
        folder.createFile(Utilities.newBlob(Utilities.base64Decode(data.image), data.type, name));
      // Plain text protects leading zeros, international phone prefixes and formula-like inputs.
      const text = values.map(value => "'" + value);
      sheet.appendRow([new Date(), ...text, file.getUrl(), data.id]);
      SpreadsheetApp.flush();
      return reply(true);
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    return reply(false);
  }
}
