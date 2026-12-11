# Free Google Enquiry Email Setup (Zero Billing Required)

Google Apps Script sends emails directly through your Google / Google Workspace account (`info@vtechiee.com` / `support@vtechiee.com`) and optionally logs every lead into Google Sheets — 100% free with no credit card or Blaze plan needed.

## Setup (2 Minutes)

1. Sign in to Google with your Vtechiee Google account (`info@vtechiee.com` or `support@vtechiee.com`) and open [script.google.com](https://script.google.com/).
   - *(Optional)* Create a Google Sheet first, then open **Extensions → Apps Script** so every lead is also saved automatically in your Sheet.
2. Replace the starter code with the contents of `google-apps-script/Code.gs`.
3. Click **Deploy → New deployment**:
   - **Type:** Web app
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Authorize the requested Gmail/MailApp permission and copy the generated **Web app URL** (`https://script.google.com/macros/s/.../exec`).
5. Open `js/main.js` and replace:
   ```js
   const GOOGLE_ENQUIRY_ENDPOINT = 'PASTE_GOOGLE_WEB_APP_URL_HERE';
   ```
   with your Web app URL, then commit and push to `master`.

While `GOOGLE_ENQUIRY_ENDPOINT` is not yet pasted, the popup widget automatically uses your existing EmailJS configuration (`service_6iixv9p` / `template_pkr57uq`).
