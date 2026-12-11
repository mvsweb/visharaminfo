# Firebase Enquiry Setup (Alternative Google Stack)

If you want to route widget enquiries through **Firebase**:

1. Install and sign in to Firebase CLI:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
2. Create or select your Firebase project and enable **Firestore** (free Spark plan allows saving leads directly from the browser using `firebase/firestore.rules`!).
3. To also send automatic emails from Firebase:
   - Either install the official **Trigger Email from Firestore** extension (`firebaseext/firestore-send-email`), **or** deploy `firebase/functions/index.js` (requires Firebase Blaze plan for outbound SMTP/HTTPS calls; Spark free tier does not allow external SMTP).
4. Once deployed, paste the HTTPS endpoint into `GOOGLE_ENQUIRY_ENDPOINT` in `js/main.js` (or use the Firestore collection write snippet).

> Tip: If you want **100% free email sending with zero billing plan**, use `google-apps-script/Code.gs` (2-minute setup via Google Apps Script).
