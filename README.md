# SACHET Web App

Next.js 15 App Router frontend for SACHET.

## Local Development

1. Copy `.env.example` to `.env.local` and configure:
   - `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000`
   - `NEXT_PUBLIC_USE_MOCK_API=false`
2. Start the app:
   ```bash
   npm install
   npm run dev
   ```

## Chrome Extension (Manifest V3) Environment Variables

- `NEXT_PUBLIC_CHROME_EXTENSION_ID`: Published Chrome Web Store extension ID or local unpacked extension ID (used by `externally_connectable` on `/integrations` and `/integrations/chrome-connected`).
- `NEXT_PUBLIC_CHROME_STORE_URL`: Chrome Web Store listing URL for the **Add to Chrome** button on `/integrations`. When unset in local development, **Add to Chrome** opens a 2-step unpacked extension guide with a copyable `chrome://extensions` link.
