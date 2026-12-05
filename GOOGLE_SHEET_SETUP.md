# Connecting Contact Form to Google Sheets 📊

This guide shows you how to connect the website's contact form directly to your Google Sheet so every inquiry is automatically added as a new row in real-time.

---

## Step 1: Create a Google Sheet
1. Open [Google Sheets](https://sheets.new) in your browser.
2. Name the sheet **"Digvijay Graphics Inquiries"** (or anything you like).

---

## Step 2: Open Google Apps Script
1. In your Google Sheet menu bar, click **Extensions** > **Apps Script**.
2. Delete whatever code is inside `Code.gs` and paste the following script:

```javascript
function doPost(e) {
  var lock = LockService.getScriptLock();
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

    // Append new inquiry
    sheet.appendRow([
      formattedDate,
      name,
      email,
      phone,
      message,
      simpleDate
    ]);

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
```

3. Click **Save** (Ctrl + S or Floppy disk icon).

---

## Step 3: Deploy as a Web App (Critical Settings)
1. In the top right corner of the Apps Script editor, click **Deploy** > **New deployment**.
2. Click the **Gear icon (⚙️)** next to "Select type" and choose **Web app**.
3. Fill in the fields:
   - **Description**: `Contact Form Webhook`
   - **Execute as**: `Me (your-email@gmail.com)`
   - **Who has access**: **`Anyone`**  *(⚠️ Crucial: Do NOT select "Only myself" or "Anyone with Google Account". It must be **Anyone** so visitors can submit forms).*
4. Click **Deploy**.
5. Grant permissions if prompted:
   - Click **Authorize access**
   - Choose your Google Account
   - Click **Advanced** > **Go to Untitled project (unsafe)** > **Allow**.
6. Copy the generated **Web app URL** (starts with `https://script.google.com/macros/s/.../exec`).

---

## Step 4: Add URL to your `.env` File
Open your `.env` file in the project and paste your URL:

```env
VITE_GOOGLE_SHEET_URL=https://script.google.com/macros/s/YOUR_ACTUAL_SCRIPT_ID/exec
```

---

## Step 5: Test the Contact Form
1. Run `npm run dev` or view your site in the browser.
2. Go to the **Contact** page (`/contact`).
3. Fill out the form and click **Send Message**.
4. Switch to your Google Sheet — the entry will appear instantly! ✨
![alt text](image.png)