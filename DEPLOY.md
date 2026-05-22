# 🚀 Deployment Guide — School Admission System

## Architecture
- **Frontend** → Vercel (free)
- **Backend** → Render (free)
- **Database** → MongoDB Atlas (free 512MB)
- **File Storage** → Cloudinary (free 25GB)

---

## Step 1 — MongoDB Atlas Setup

You already have a cluster. Just:

1. Go to **https://cloud.mongodb.com**
2. Open your cluster → **Connect** → **Connect your application**
3. Copy the connection string. It looks like:
   ```
   mongodb+srv://saranzoro2_db_user:<db_password>@cluster0.f45wbby.mongodb.net/
   ```
4. Replace `<db_password>` with your actual password
5. Add the database name: append `school_admission` before the `?`
   ```
   mongodb+srv://saranzoro2_db_user:YOUR_PASSWORD@cluster0.f45wbby.mongodb.net/school_admission?retryWrites=true&w=majority
   ```
6. **Network Access**: In Atlas → Security → Network Access → Add IP Address → **0.0.0.0/0** (Allow from anywhere)

---

## Step 2 — Cloudinary Setup

1. Create free account at **https://cloudinary.com**
2. Go to your Dashboard
3. Note down:
   - **Cloud Name** (e.g. `dxyz1234`)
   - **API Key** (e.g. `123456789012345`)
   - **API Secret** (e.g. `abcDEF_ghiJKL_mnoPQR`)

---

## Step 3 — Deploy Backend to Render

1. Push your code to a GitHub repository
2. Go to **https://render.com** → New → Web Service
3. Connect your GitHub repo → select the `backend` folder
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Environment**: Node

4. Add these **Environment Variables** in Render dashboard:

| Key | Value |
|-----|-------|
| `PORT` | `5000` |
| `MONGODB_URI` | `mongodb+srv://saranzoro2_db_user:YOUR_PASSWORD@cluster0.f45wbby.mongodb.net/school_admission?retryWrites=true&w=majority` |
| `JWT_SECRET` | `any_long_random_string_min_32_chars` |
| `JWT_EXPIRE` | `7d` |
| `NODE_ENV` | `production` |
| `FRONTEND_URL` | `https://your-app.vercel.app` *(fill after Step 4)* |
| `CLOUDINARY_CLOUD_NAME` | your cloud name |
| `CLOUDINARY_API_KEY` | your api key |
| `CLOUDINARY_API_SECRET` | your api secret |

5. Click **Create Web Service**
6. Wait 2–3 minutes → copy your Render URL (e.g. `https://school-admission-api.onrender.com`)

---

## Step 4 — Deploy Frontend to Vercel

1. Go to **https://vercel.com** → New Project
2. Import your GitHub repo → select the `frontend` folder
   - **Root Directory**: `frontend`
   - **Framework Preset**: Next.js

3. Add this **Environment Variable**:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_API_URL` | `https://your-render-url.onrender.com/api` |

4. Click **Deploy**
5. Copy your Vercel URL (e.g. `https://school-admission.vercel.app`)

6. Go back to **Render** → your service → Environment → update `FRONTEND_URL` to your Vercel URL → Redeploy

---

## Step 5 — First Login

1. Open `https://your-app.vercel.app`
2. Login with: **admin** / **admin123**
3. Go to **Settings** → set your admission number prefix and starting number
4. **Change the admin password immediately** (for security)

---

## File: `backend/.env` (for local development)

```env
PORT=5000
MONGODB_URI=mongodb+srv://saranzoro2_db_user:YOUR_PASSWORD@cluster0.f45wbby.mongodb.net/school_admission?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_min_32_characters
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## File: `frontend/.env.local` (for local development)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Troubleshooting

**"Cannot connect to database"**
→ Check MongoDB Atlas Network Access → add `0.0.0.0/0`
→ Verify the password in MONGODB_URI is correct (no `<>` brackets)

**"CORS error"**
→ Make sure `FRONTEND_URL` in Render exactly matches your Vercel URL (no trailing slash)

**"File upload fails"**
→ Double-check Cloudinary credentials in Render environment variables

**"Login not working"**
→ Check that backend is running: visit `https://your-render-url.onrender.com/api/health`
→ On Render free tier, server sleeps after 15 min — first request takes ~30 seconds to wake up
