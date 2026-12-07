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

## Production readiness

The backend restricts CORS to `CLIENT_URL`, skips development request logging in production, and does not include stack traces in production API error responses. The server start script is `npm start`. The frontend API client reads `VITE_API_URL`.

For the deployed backend, set these values in the hosting provider (do not put production secrets in this repository):

| Variable | Production value |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Provided by the host; Render sets this automatically |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Private random value, at least 32 characters |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | Exact deployed frontend origin, such as `https://your-app.vercel.app` |
| `MAX_FILE_SIZE_MB` | `10` |
| `UPLOAD_DIR` | `uploads` |

Set the frontend build variable `VITE_API_URL` to the deployed backend URL followed by `/api`, for example `https://your-api.onrender.com/api`.

The Vercel SPA rewrite is in `client/vercel.json`; the Netlify alternative is `client/public/_redirects`. The frontend deployment root is `client`, so these files are included in its build/deployment.

## Deployment (free tier)

Local setup and the demo flow have been verified and the project owner has confirmed that local testing works. Proceed one provider at a time; the production secrets below must be entered only in the provider dashboards or local ignored `.env` files.

1. **GitHub:** create an empty repository and push this project. Check that `.env` files are not included; only `.env.example` files belong in Git.
2. **MongoDB Atlas:** create a free cluster, a database user, and network access. Prefer limiting access to the hosting provider's addresses when available; use a strong database password. Copy the application connection string and replace its password/database name as directed by Atlas.
3. **Vercel frontend:** import the GitHub repository, set root directory to `client`, build command to `npm run build`, and output directory to `dist`. Deploy once to obtain the exact frontend URL; the API will not work until the backend is connected.
4. **Render backend:** create a Web Service from the same GitHub repository, set root directory to `server`, build command to `npm install`, and start command to `npm start`. Add every backend variable in the table above, using the Atlas URI and the exact Vercel origin for `CLIENT_URL`.
5. **Connect and seed:** add `VITE_API_URL` to Vercel using the Render URL plus `/api`, then redeploy the frontend. If demo data is wanted, run `npm run seed` locally with the Atlas URI exactly once; it resets the database collections.
6. **Smoke-test:** test `/api/health`, login, handover creation, document upload/download, and notifications using `TESTING.md`. Update Render's `CLIENT_URL` and redeploy if the final Vercel URL changes.

**Upload storage warning:** uploads currently use `server/uploads` on local disk. Free hosting disks may be temporary, so uploaded files can disappear when a service restarts or redeploys. Cloudinary (or another persistent object-storage provider) is not configured. Do not rely on uploaded files persisting in production unless storage is migrated; switching providers requires separate owner approval and changes to the upload middleware and document controller.

### GitHub

1. Sign in at [github.com](https://github.com). Use the top-right **+** menu, then select **New repository**.
2. Name the repository `udhs`, choose **Private** or **Public**, and leave **Add a README**, **Add .gitignore**, and **Choose a license** unchecked. Select **Create repository**.
3. In VS Code, open a PowerShell terminal at the project root and run `git status --short` and `git remote -v`. Confirm no `.env` files are staged or tracked. If no remote exists, add the HTTPS URL shown by GitHub:

   ```powershell
   git branch -M main
   git remote add origin "https://github.com/YOUR-USERNAME/udhs.git"
   git push -u origin main
   ```

   Replace the URL with the one GitHub displayed. If `origin` already exists, use `git remote set-url origin "YOUR-REPOSITORY-URL"` instead of `git remote add`. Complete GitHub's browser sign-in prompt if it appears. Never paste passwords or access tokens into chat.

### MongoDB Atlas

1. Sign in to [cloud.mongodb.com](https://cloud.mongodb.com), create a project, and select **Build a Database**.
2. Choose the **Free** cluster option, select a provider/region near the backend, name the cluster, and create it.
3. In **Security → Database Access**, choose **Add New Database User**. Create a username and strong password; grant read/write access for the application database. Save the password somewhere private.
4. In **Security → Network Access**, choose **Add IP Address**. Add your current IP for local seeding. Render's free outbound IP may change; if Atlas does not offer a stable Render IP to allow, `0.0.0.0/0` permits connections from any IP. Use this only with a strong database-user password and do not reuse that password elsewhere.
5. In **Database → Connect → Drivers**, choose Node.js and copy the connection string. Replace the username/password placeholders, URL-encode special characters in the password if needed, and use `udhs` as the database name. Do not put this URI in GitHub or share it in chat.

### Vercel frontend

1. Sign in at [vercel.com](https://vercel.com), select **Add New → Project**, connect GitHub if asked, then select the `udhs` repository and choose **Import**.
2. In project settings, set **Root Directory** to `client`, **Framework Preset** to **Vite**, **Build Command** to `npm run build`, and **Output Directory** to `dist`.
3. Add `VITE_API_URL` with a temporary value such as `https://placeholder.invalid/api`, select the **Production** environment, then click **Deploy**. The first page deployment is only to obtain the Vercel URL; API calls will work after you replace the temporary value with the Render URL.
4. Copy the exact production URL (for example, `https://udhs.vercel.app`). This exact origin is needed for Render's `CLIENT_URL`.

### Render backend and final connection

1. Sign in at [render.com](https://render.com), select **New → Web Service**, connect GitHub, and select the `udhs` repository.
2. Set **Root Directory** to `server`, **Build Command** to `npm install`, **Start Command** to `npm start`, and choose the **Free** instance type if available.
3. Under **Environment Variables**, add `NODE_ENV=production`, the Atlas `MONGO_URI`, a private 48-byte random `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, the exact Vercel origin as `CLIENT_URL`, `MAX_FILE_SIZE_MB=10`, and `UPLOAD_DIR=uploads`. Render supplies `PORT`; do not hardcode it. Generate a secret locally with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and paste it directly into Render, not into Git or chat.
4. Click **Create Web Service** and wait for the deployment to finish. Check `https://YOUR-SERVICE.onrender.com/api/health`; it should return `{"success":true,"status":"ok"}`.
5. In the Vercel project, open **Settings → Environment Variables**, edit `VITE_API_URL` to `https://YOUR-SERVICE.onrender.com/api` for **Production**, save, then redeploy the latest deployment.
6. To seed Atlas once, temporarily set `MONGO_URI` in the ignored local `server/.env` to the Atlas URI, run `Set-Location server; npm run seed`, and then restore the local URI if you still use local MongoDB. Seeding clears the application's collections; never run it against data you want to keep.
7. Test login, create a handover, upload and download a document, and check notifications. Remember that local-disk uploads on a free host may be lost after a restart or redeploy.

## Final deliverables checklist
- [x] README.md with screenshot, features, demo logins, and local setup
- [x] `.env.example` files in both apps
- [x] Seed script and local demo flow verified
- [x] No browser console errors; frontend production build succeeds
- [x] Production environment, SPA rewrites, and deployment instructions verified
- [ ] Cloud file storage decision and live deployment — owner decision/credentials required
