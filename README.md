# SubhVivah — Luxury Wedding Planning & Vendor Coordination Studio

**SubhVivah** is a full-stack wedding planning and vendor coordination platform built with **React 18 + Vite** on the frontend and **Node.js + Express + MongoDB (Mongoose)** on the backend (with automatic persistent local JSON fallback when MongoDB Atlas is unavailable).

It unifies palatial vendor discovery, side-by-side vendor comparisons, cultural ceremony timelines, interactive guest-list seating layouts, itemized wedding accounts, personalized styling insights, VIP Concierge allocation, and a hidden Admin CMS console.

---

## 🌟 Core Product Features & Modules

### 1. Wedding Dashboard (`/dashboard`)
- **Executive 4-KPI Strip:** Live ceremony date picker & countdown, editable celebration name, budget commitment status, and VIP Vivah Concierge shortcut.
- **Wedding Budget & Cost Estimator:** Instant category budget benchmarks based on destination city, aesthetic vibe, and guest count.
- **Shubh Muhurat Auspicious Calendar:** Vedic Panchang & Nakshatra aligned wedding dates synced to your studio.
- **Ceremony Checklist:** Interactive ritual checklist with live cloud persistence.

### 2. Vendor Explorer & Directory (`/vendors`)
- **Multi-Category Directory:** Curated partners across **Venues, Royal Catering, Bespoke Decor, and Cinema & Photography**.
- **Search & Filters:** Text search, category filter, destination city filter, sorting by rating or price, and SubhVivah Verified™ audit toggle.
- **Side-by-Side Comparison Matrix:** Compare up to 3 vendors simultaneously across pricing, ratings, experience, verified audit points, and themes.

### 3. Vendor Profiles & Quotations (`/vendors/:id`)
- **Detailed Showcase:** Imagery, experience level, verified credentials, and interactive package cards.
- **Direct Quotation Request:** Submit inquiries saved directly to your Wedding Planner account.
- **Shortlist Toggle:** Bookmark preferred partners across the studio.

### 4. Wedding Planner & Budget Suite (`/planner`)
- **Ceremony Timeline & Cultural Ritual Packs:** One-click ritual packs (*North Indian / Punjabi, Marwari / Rajasthani, South Indian*) plus custom ceremony/task creation and removal.
- **Guest List & Visual Seating Studio:** RSVP toggling (`Yes`, `Pending`, `No`), Bride/Groom segmentation, round banqueting tables (`T1`–`T4`), and guest removal.
- **Budget & Accounts Management:** SVG Category Donut Chart, budget target adjuster, itemized paid/due accounts, and expense removal.
- **Quotation Inquiries Tracker:** Track and manage submitted vendor quote bids.

### 5. Personalized Styling & Vendor Insights (`/insights`)
- Theme affinity breakdown, category exploration tracking, category budget utilization alerts, curated packages, and smart vendor recommendations.

### 6. Hidden Admin CMS (`/admin` or `/#/admin`)
- Protected by server-side fixed admin credentials (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) and HMAC-signed tokens.
- Manage users & login history, CRUD vendors, Real Wedding Stories, Shubh Muhurat dates, Popular Packages, and Hero/VIP site copy live.

---

## 🛠️ Architecture & Tech Stack

- **Frontend (`frontend/`):** React 18, React Router DOM v6 (HashRouter), Vite, React Context (`StoreContext`), custom CSS design system, and SVG visualizations.
- **Backend (`backend/`):** Express 4, Mongoose 8 (MongoDB Atlas), scrypt password hashing, HMAC-SHA256 bearer tokens, rate limiting, and local JSON fallback (`backend/data/local-db.json`).

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- npm

### 1. Install Dependencies
```bash
npm --prefix frontend install
npm --prefix backend install
```

### 2. Configure Environment Variables
Create `backend/.env` with:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=your_strong_admin_password
AUTH_SECRET=your_random_secret_key
```
*(If `MONGO_URI` is omitted or unreachable, the backend automatically falls back to `backend/data/local-db.json`.)*

### 3. Run Locally
Start the backend API server (port `5000`):
```bash
npm run backend
```

In a second terminal, start the frontend dev server (port `5173`):
```bash
npm run dev
```

### 4. Seed Default Catalog Data (Optional)
Upserts default vendors and CMS content into MongoDB without deleting existing user wedding plans:
```bash
npm run seed
```

### 5. Production Build
```bash
npm run build
```
Outputs the production bundle to `frontend/dist/`.

---

## 📄 License
This project is open-source under the MIT License.
