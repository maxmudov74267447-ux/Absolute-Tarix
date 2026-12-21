# Absolute Tarix

Next.js, Node.js 24, Vercel private Blob. Run npm install and npm run dev. Production requires BLOB_READ_WRITE_TOKEN for the initialized private store and MIGRATION_SECRET for legacy account linking. Never commit credentials or student records. The one-time import endpoint is closed. The sites directory contains legacy source references.

Administrators can grant or revoke delegated access from Admin panel → O‘quvchilar faolligi → profile. Verify the account code before confirming. Gmail addresses are self-reported and never determine privileges.

## Google orqali kirish

In Google Cloud Console, configure Google Auth Platform and create a Web application OAuth client. Add the exact deployment origin to Authorized JavaScript origins (for production: `https://absolute-tarix.vercel.app`). The Google Identity Services popup uses the JavaScript callback, not a redirect URI. Set `GOOGLE_CLIENT_ID` in Vercel and redeploy. No client secret is used. Without this environment variable the existing login remains unchanged and the Google button stays hidden.

Existing users must sign in using their current device or saved personal link, then open Shaxsiy kabinet to link Google. A matching email never links a profile. New Google profiles do not inherit any roles or results. Test with a staging project and isolated Blob store before enabling the button in production.
