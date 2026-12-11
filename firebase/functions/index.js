const { onRequest } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');

admin.initializeApp();

const escapeHtml = (value) =>
  String(value).replace(/[&<>'"]/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[ch]));

exports.submitEnquiry = onRequest({ cors: ['https://vtechiee.com'] }, async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }

  try {
    const { name = '', mobile = '', email = '', message = '', _honey = '' } = req.body || {};
    if (String(_honey).trim()) {
      return res.status(200).json({ ok: true, message: 'Thank you. Your enquiry has been received.' });
    }

    const cleanName = String(name).trim().slice(0, 120);
    const cleanMobile = String(mobile).trim().slice(0, 30);
    const cleanEmail = String(email).trim().slice(0, 160);
    const cleanMessage = String(message).trim().slice(0, 3000);

    if (cleanName.length < 2 || !/^[0-9+\-\s()]{7,20}$/.test(cleanMobile) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanMessage.length < 10) {
      return res.status(400).json({ ok: false, message: 'Please provide valid name, phone, email and requirement.' });
    }

    const db = admin.firestore();
    await db.collection('enquiries').add({
      name: cleanName,
      mobile: cleanMobile,
      email: cleanEmail,
      message: cleanMessage,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Compatible with official Firebase "Trigger Email from Firestore" extension (`mail` collection)
    await db.collection('mail').add({
      to: ['info@vtechiee.com', 'support@vtechiee.com'],
      replyTo: cleanEmail,
      message: {
        subject: `[Vtechiee Enquiry] New message from ${cleanName}`,
        html: `<p><strong>Name:</strong> ${escapeHtml(cleanName)}</p><p><strong>Phone / WhatsApp:</strong> ${escapeHtml(cleanMobile)}</p><p><strong>Email:</strong> ${escapeHtml(cleanEmail)}</p><p><strong>Requirement:</strong><br>${escapeHtml(cleanMessage).replace(/\n/g, '<br>')}</p>`
      }
    });

    return res.status(200).json({ ok: true, message: 'Thank you! Your enquiry has been sent successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: 'Unable to process enquiry right now.' });
  }
});
