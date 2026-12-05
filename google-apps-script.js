/**
 * ============================================================
 * GOOGLE APPS SCRIPT FOR CONTACT FORM INTEGRATION
 * Digvijay Graphics - Website Contact Form
 * ============================================================
 * 
 * Step-by-step Quick Setup:
 * 1. Open Google Sheets (https://sheets.new)
 * 2. Rename the sheet tab to "Sheet1" (default) or name the file "Digvijay Graphics Inquiries"
 * 3. Click menu "Extensions" > "Apps Script"
 * 4. Paste this entire script into the Code.gs editor (replace existing code)
 * 5. Click "Save" (Ctrl+S or Floppy disk icon)
 * 6. Click the blue "Deploy" button (top right) > "New deployment"
 * 7. Click the gear icon next to "Select type" and choose "Web app"
 * 8. Configure:
 *    - Description: Contact Form Webhook
 *    - Execute as: Me (your-email@gmail.com)
 *    - Who has access: Anyone (IMPORTANT: must be "Anyone")
 * 9. Click "Deploy" and authorize permissions:
 *    - Click "Authorize access"
 *    - Select your Google account
 *    - Click "Advanced" > "Go to Untitled project (unsafe)" > "Allow"
 * 10. Copy the generated Web app URL (ends in /exec)
 * 11. Paste it into your project's .env file:
 *     VITE_GOOGLE_SHEET_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  // Wait up to 15 seconds for lock to handle concurrent submissions
  lock.tryLock(15000);

  try {
    var sheetName = "Sheet1";
    var doc = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = doc.getSheetByName(sheetName) || doc.getActiveSheet();

    // Automatically create styled headers if sheet is empty
    if (sheet.getLastRow() === 0) {
      var headerRow = ["Date & Time", "Full Name", "Email Address", "Phone Number", "Message", "Submission Date"];
      sheet.appendRow(headerRow);
      var headerRange = sheet.getRange(1, 1, 1, headerRow.length);
      headerRange.setFontWeight("bold");
      headerRange.setBackground("#0052cc");
      headerRange.setFontColor("#ffffff");
      sheet.setFrozenRows(1);
    }

    var data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    var now = new Date();
    var timeZone = Session.getScriptTimeZone() || "Asia/Kolkata";
    var formattedDate = Utilities.formatDate(now, timeZone, "yyyy-MM-dd HH:mm:ss");
    var simpleDate = Utilities.formatDate(now, timeZone, "dd/MM/yyyy");

    var name = (data.name || "").toString().trim();
    var email = (data.email || "").toString().trim();
    var phone = (data.phone || "Not provided").toString().trim();
    var message = (data.message || "").toString().trim();

    // Append the row to Google Sheet
    sheet.appendRow([
      formattedDate,
      name,
      email,
      phone,
      message,
      simpleDate
    ]);

    // Auto-fit columns
    for (var col = 1; col <= 6; col++) {
      sheet.autoResizeColumn(col);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", message: "Inquiry saved successfully" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput("Digvijay Graphics Contact Webhook is running successfully.")
    .setMimeType(ContentService.MimeType.TEXT);
}
