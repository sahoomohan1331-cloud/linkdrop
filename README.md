# LinkDrop — Smart Bio-Link Page Builder

A full-stack web application that lets creators build a beautiful mobile landing page accessible from one URL, with click analytics.

## 🚀 Quick Start

### Step 1: Start the app
Right-click `start.ps1` → **Run with PowerShell**  
OR from any terminal:
```powershell
Set-ExecutionPolicy Bypass -Scope Process
.\start.ps1
```

### Step 2: Open the app
Go to **http://localhost:5173** in your browser

### Step 3: Create an account
Click **Get Started Free** → Register → Build your page!

---

## 📁 Project Structure

```
linkdrop/
├── server/          ← Node.js + Express backend (port 3001)
│   ├── prisma/      ← Database schema + SQLite DB file
│   └── src/
│       ├── routes/  ← API endpoints
│       └── middleware/
├── client/          ← React + Vite frontend (port 5173)
│   └── src/
│       ├── pages/   ← Landing, Login, Register, Dashboard, PublicBio
│       ├── components/dashboard/
│       ├── context/ ← Auth state
│       └── api/     ← Axios API client
└── start.ps1        ← One-click startup script
```

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Vanilla CSS (dark glassmorphism theme) |
| Backend | Node.js + Express |
| Database | SQLite via Prisma ORM |
| Auth | JWT + bcrypt |
| Charts | Recharts |

## 🔌 API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login

### Page
- `GET /api/page` — Get current user's page
- `PATCH /api/page` — Update profile/theme/username
- `GET /p/:username` — Public bio page data

### Links
- `GET /api/links` — Get all links
- `POST /api/links` — Add link
- `PATCH /api/links/:id` — Update link
- `DELETE /api/links/:id` — Delete link

### Analytics
- `POST /api/track/:linkId` — Record click + redirect
- `GET /api/analytics/summary` — Stats overview
- `GET /api/analytics/chart?days=7` — Chart data

## 📊 Database Schema
- **User** — email, password hash
- **Page** — username, display name, bio, avatar, theme
- **Link** — title, url, icon, sort order, active flag
- **ClickEvent** — link click logs with timestamp

## 🎓 B.Tech Project Info
- **Topic**: Importance of Content Creation in Business Management
- **Application**: Smart Bio-Link Page Builder (Digital Marketing Tool)
- **Student**: Madhusmita Panda
