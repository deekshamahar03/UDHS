# SETUP_AND_DEPLOYMENT.md

## Prerequisites

1. Install Node.js 20+ and verify it in PowerShell with `node -v` and `npm -v`.
2. Install VS Code.
3. Start MongoDB Community Server locally, or prepare a MongoDB Atlas connection string. The local example URI is `mongodb://127.0.0.1:27017/udhs`.
4. Git is optional for running the project.

## Run locally on Windows

Open two PowerShell terminals in VS Code, both starting at the project root.

**Terminal 1 — backend**

```powershell
cd server
copy .env.example .env
npm install
npm run seed
npm run dev
```

**Terminal 2 — frontend**

```powershell
cd client
copy .env.example .env
npm install
npm run dev
```

Run each `copy` command only when that app's `.env` file does not exist. Keep existing `.env` files so you do not overwrite local settings. For a fresh local setup, edit `server/.env` and replace the example `JWT_SECRET` with a private random value of at least 32 characters. The checked-in `.env.example` files contain placeholders, not real secrets.

The backend terminal should report that MongoDB connected and the server is running on port 5000. The frontend terminal should print its local Vite URL. Open [http://localhost:5173](http://localhost:5173) and sign in with `admin@udhs.com` / `Password@123`.

To confirm the API is healthy from PowerShell, run:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

`npm run seed` clears and recreates the demo collections. Use it only with a development database whose data can be reset. The demo accounts and the complete Rahul → Anita → admin test flow are listed in `TESTING.md`.

## Deployment (free tier)

Do not begin deployment until local setup and the demo flow have been checked and the project owner confirms. The deployment checklist below is a high-level outline; production changes and click-by-click deployment steps are deferred until that confirmation.

**Database:** MongoDB Atlas (restrict IP access; strong DB password).
**Backend → Render (or Railway):**
- New Web Service from GitHub, root `server`, build `npm install`, start `npm start`.
- Env vars: all from `.env.example` with production values; `NODE_ENV=production`, `CLIENT_URL=<frontend URL>`.
- Note: free-tier disk is ephemeral → uploaded files may vanish. For real persistence switch storage to Cloudinary/S3 (abstract in `middleware/upload.js` + `document.controller.js`); mention this limitation in the report.
**Frontend → Vercel or Netlify:**
- Root `client`, build `npm run build`, output `dist`, env `VITE_API_URL=<backend URL>/api`.
- Add SPA fallback: Vercel `vercel.json` rewrite all to `/index.html`; Netlify `public/_redirects`: `/* /index.html 200`.
**After deploy:** update backend `CLIENT_URL` to the exact frontend URL, redeploy, run smoke tests from TESTING.md.

## Final deliverables checklist
- [x] README.md with screenshot, features, demo logins, and local setup
- [x] `.env.example` files in both apps
- [x] Seed script and local demo flow verified
- [x] No browser console errors; frontend production build succeeds
- [ ] Production preparation and deployment — pending owner confirmation of local testing
