# SETUP_AND_DEPLOYMENT.md

## Prerequisites (user installs once)
1. Node.js LTS from nodejs.org → verify `node -v`, `npm -v`
2. VS Code
3. MongoDB: **Option A (easiest, recommended):** MongoDB Atlas free cluster → create DB user → Network Access allow `0.0.0.0/0` (dev only) → copy connection string into `MONGO_URI` (add DB name `udhs`). **Option B:** MongoDB Community Server + Compass, URI `mongodb://127.0.0.1:27017/udhs`.
4. Git (optional but recommended)

## Run locally
```bash
# Terminal 1 — backend
cd server
cp .env.example .env        # Windows: copy .env.example .env  (then edit values)
npm install
npm run seed                # loads demo data
npm run dev                 # http://localhost:5000

# Terminal 2 — frontend
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```
Open http://localhost:5173 and log in with `admin@udhs.com` / `Password@123`.

Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

## Deployment (free tier)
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
- [ ] README.md with screenshots, features, setup
- [ ] `.env.example` files in both apps
- [ ] Seed script works from empty DB
- [ ] All items in PROGRESS_TRACKER.md ticked
- [ ] No console errors; production build (`npm run build`) succeeds
