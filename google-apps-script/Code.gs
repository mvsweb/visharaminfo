// Vtechiee Free Google Enquiry Mailer (Google Apps Script Web App)
// Sends enquiries to info@vtechiee.com & support@vtechiee.com and logs to Google Sheets.

const RECIPIENT_EMAILS = 'info@vtechiee.com,support@vtechiee.com';
const COMPANY_NAME = 'Vtechiee';

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || '{}';
    const data = JSON.parse(raw);

    const honey = String(data._honey || data.website || '').trim();
    if (honey) {
      return jsonResponse({ ok: true, message: 'Thank you. Your enquiry has been received.' });
    }

    const name = String(data.name || '').trim().slice(0, 120);
    const mobile = String(data.mobile || '').trim().slice(0, 30);
    const email = String(data.email || '').trim().slice(0, 160);
    const message = String(data.message || '').trim().slice(0, 3000);

    if (name.length < 2) {
      return jsonResponse({ ok: false, message: 'Valid name is required.' });
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(mobile)) {
      return jsonResponse({ ok: false, message: 'Valid phone / WhatsApp number is required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ ok: false, message: 'Valid email address is required.' });
    }
    if (message.length < 10) {
      return jsonResponse({ ok: false, message: 'Please enter at least 10 characters in requirement.' });
    }

    // 1. Optional Google Sheet logging if bound to a Spreadsheet
    try {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      if (ss) {
        const sheet = ss.getSheets()[0];
        if (sheet.getLastRow() === 0) {
          sheet.appendRow(['Timestamp', 'Name', 'Phone / WhatsApp', 'Email', 'Requirement']);
        }
        sheet.appendRow([new Date(), name, mobile, email, message]);
      }
    } catch (sheetErr) {
      // Continue sending email even if standalone script without Sheet
    }

    // 2. Send notification to Vtechiee inbox
    const adminSubject = `[Vtechiee Enquiry] New message from ${name}`;
    const adminHtml = `
      <h2>New Website Enquiry - ${COMPANY_NAME}</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(mobile)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Requirement:</strong></p>
      <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
      <hr>
      <p style="font-size:12px;color:#64748b;">Sent from vtechiee.com enquiry widget</p>
    `;

    MailApp.sendEmail({
      to: RECIPIENT_EMAILS,
      replyTo: email,
      subject: adminSubject,
      htmlBody: adminHtml
    });

    // 3. Send confirmation auto-reply to customer
    const userHtml = `
      <p>Hi ${escapeHtml(name)},</p>
      <p>Thank you for contacting <strong>Vtechiee</strong>. We have received your enquiry and our team will reach out shortly.</p>
      <p><strong>Your requirement:</strong></p>
      <blockquote style="border-left:3px solid #1a75ff;padding-left:12px;color:#334155;">
        ${escapeHtml(message).replace(/\n/g, '<br>')}
      </blockquote>
      <p>For urgent assistance, contact us on WhatsApp Business / Phone at <strong>+91 94874 61246</strong> or reply to <strong>info@vtechiee.com</strong>.</p>
      <p>Regards,<br><strong>Vtechiee Team</strong><br>No. 212, Appapillai Street, Melvisharam, Tamil Nadu, India</p>
    `;

    MailApp.sendEmail({
      to: email,
      replyTo: 'info@vtechiee.com',
      subject: 'We received your enquiry - Vtechiee',
      htmlBody: userHtml
    });

    return jsonResponse({ ok: true, message: 'Thank you! Your enquiry has been sent successfully.' });
  } catch (err) {
    return jsonResponse({ ok: false, message: 'Unable to send enquiry right now.' });
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>'"]/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[ch]));
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
