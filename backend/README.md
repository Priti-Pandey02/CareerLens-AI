# CareerLens AI — Backend (Node.js + Express)

REST API server for authentication (JWT + bcrypt), in-memory PDF upload validation, AI service orchestration, and MongoDB Atlas persistence.

## Local Development (PowerShell)

```powershell
cd backend
Copy-Item .env.example .env
# Fill in MONGODB_URI and JWT_SECRET in backend/.env
npm install
npm run dev
```

Run automated tests:
```powershell
node --test tests/*.test.js
```

## Render Deployment

- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`

### Required Environment Variables on Render
- `NODE_ENV=production`
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — strong random secret (never commit)
- `JWT_EXPIRES_IN=7d`
- `AI_SERVICE_URL` — deployed Render URL of the Python AI service (e.g., `https://careerlens-ai-service.onrender.com`)
- `AI_SERVICE_API_KEY` — shared secret matching the Python AI service
- `CORS_ORIGIN` — deployed Vercel frontend URL (e.g., `https://careerlens-ai.vercel.app`)
- `MAX_FILE_SIZE_MB=5`
