# TECH_STACK.md

Use **exactly** these. Do not swap libraries without logging a decision.

## Runtime
- Node.js 20+ LTS (22 recommended), npm 9+
- MongoDB: local Community Server **or** MongoDB Atlas free tier
- Keep backend dependency major versions compatible with Node.js 20+; prefer Mongoose 8 and dotenv 16. Use node-cron 4 to avoid the vulnerable uuid dependency in node-cron 3.

## Frontend (`/client`)
| Purpose | Library |
|---|---|
| Build tool | **Vite** (React template) |
| UI | React 18, JavaScript (no TypeScript) |
| Styling | **Tailwind CSS v3.4** + PostCSS + Autoprefixer (use v3, NOT v4, for simple setup) |
| Routing | react-router-dom v7 |
| HTTP | axios (single configured instance with JWT interceptor) |
| Charts | recharts |
| Icons | lucide-react |
| Toasts | react-hot-toast |
| Forms | plain controlled inputs (react-hook-form optional if agent logs decision) |
| Dates | date-fns |

State management: React Context (`AuthContext`, optionally `NotificationContext`). No Redux.

## Backend (`/server`)
| Purpose | Library |
|---|---|
| Server | express |
| DB | mongoose |
| Auth | jsonwebtoken |
| Hashing | **bcryptjs** (pure-JS bcrypt; avoids Windows native build errors with `bcrypt`. Same algorithm.) |
| Validation | express-validator |
| Uploads | multer |
| Security | helmet, cors, express-rate-limit, express-mongo-sanitize |
| Config | dotenv |
| Logging | morgan |
| Scheduler | node-cron (deadline notifications) |
| Dev | nodemon |

Module system: **CommonJS** (`require`) on backend. ES modules on frontend (Vite default).

## Install commands (agent should give these to the user)
```bash
# Backend
mkdir server && cd server
npm init -y
npm i express mongoose jsonwebtoken bcryptjs express-validator multer helmet cors express-rate-limit express-mongo-sanitize dotenv morgan node-cron
npm i -D nodemon

# Frontend
cd ..
npm create vite@latest client -- --template react
cd client
npm i
npm i react-router-dom axios recharts lucide-react react-hot-toast date-fns
npm i -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

## Scripts
Server `package.json`: `"dev": "nodemon src/server.js"`, `"start": "node src/server.js"`, `"seed": "node src/seed/seed.js"`.
Client: Vite defaults (`dev`, `build`, `preview`).

## Ports
- API: `5000` · Client: `5173` · Vite dev proxy `/api` → `http://localhost:5000` (or use `VITE_API_URL`).

## Environment variables
Server `.env.example`:
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/udhs
JWT_SECRET=replace_with_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE_MB=10
UPLOAD_DIR=uploads
```
Client `.env.example`:
```
VITE_API_URL=http://localhost:5000/api
```
