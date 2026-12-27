# CoreStack Restaurant — Firebase Cloud Functions v2 Reference

This directory defines the server-side production boundary for Firebase Cloud Functions v2:
- Authoritative order creation and kobo total calculation
- Flutterwave payment initialization and independent transaction verification
- Signed Flutterwave webhook handler with Firestore transaction idempotency
- Custom domain verification and staff invitation emails

Deploy when Firebase Blaze billing and secrets are configured:
```bash
firebase functions:secrets:set FLUTTERWAVE_SECRET_KEY
firebase functions:secrets:set FLUTTERWAVE_WEBHOOK_HASH
firebase deploy --only functions
```
