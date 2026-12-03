# APEX GYM OS — Multi-Branch Gym Management System

A low-latency, multi-branch **Gym Management System** built with **React, TypeScript, Vite**, and **Google Firebase** (Hosting, Authentication, and Cloud Firestore). Designed for gym business owners and trainers to manage branches, trainer accounts, member check-ins, visit logs, equipment, consumable supplies, and cleaning/maintenance operations in real time.

**Live Production URL**: https://apex-gym-os-2026.web.app

---

## Features

- **Role-Based Portals (Owner & Trainer)**:
  - Two-step portal selection (**Business Owner** vs. **Trainer**) on the home screen.
  - **Business Owner**: Full control across all branches, trainer account provisioning (via secondary Firebase Auth instance so the Owner stays signed in), customer billing/memberships, inventory, supplies, staff, and analytics.
  - **Trainer**: Scoped portal for assigned clients, visit logging, equipment check-in/out, supply availability, and maintenance reporting.
- **Multi-Branch Gym Management**: Create and manage multiple gym locations, operating hours, floor capacity, and operational status (`active`, `maintenance`, `closed`), with a global branch filter in the topbar.
- **Customers & Live Check-Ins**: Member directory with search, membership plans (`basic`, `pro`, `vip`), payment status, trainer assignment, and 1-click Gym Check-In / Check-Out.
- **Connected Visit & Trainer Sheet (`/visits`)**: Persistent `visitLogs` collection recording every gym and trainer visit (date, check-in/out time, trainer visited, session type, notes), with date/trainer filters and **CSV Sheet Export**.
- **History & Charts (`/analytics`)**: Pure SVG Donut/Pie chart of trainer visit distribution, daily visit volume bar chart, session type breakdown, and combined operations history.
- **Inventory & Required Supplies (`/inventory`)**:
  - Equipment Check-In / Check-Out with condition tracking and immutable audit logs.
  - Consumable supplies stock management with `+/-` adjustments and automatic `in_stock`, `low_stock`, and `out_of_stock` alerts.
- **Cleaning & Maintenance (`/maintenance`)**: Staff directory (cleaning, maintenance, or both) with shift schedules and a task board for cleaning and urgent equipment repairs.
- **Modern UI & Motion**: Consistent Obsidian Black (`#0F1115`) / Editorial Light theme with Volt Lime (`#C8F135`) accents, Light/Dark mode toggle, GPU-accelerated `ParallaxBanner` headers, `GlideReveal` scroll animations, and 3D animated tile deletion.
- **Service Suspension Gate**: Instant **Service Temporarily Down** screen controllable via Firestore (`settings/site`) or `VITE_SITE_SUSPENDED` build flag.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, React Router v7, Vite 6, Lucide React
- **Backend & Hosting**: Google Firebase (Firebase Hosting, Firebase Authentication, Cloud Firestore with IndexedDB offline persistence)
- **Testing**: Vitest, Testing Library, jsdom
- **CI/CD**: GitHub Actions (`.github/workflows/firebase-hosting-merge.yml`)

---

## Architecture

```mermaid
flowchart LR
    Browser["Owner / Trainer Browser"] -->|"Static Bundle (Global CDN)"| Hosting["Firebase Hosting"]
    Browser -->|"Auth Tokens"| Auth["Firebase Authentication"]
    Browser -->|"Real-time WebChannel + IndexedDB Cache"| Firestore["Cloud Firestore"]
    Auth -.->|"UID & Role Verification"| Rules["Firestore Security Rules"]
    Rules --> Firestore
    GitHub["GitHub (main)"] -->|"CI/CD Build & Deploy"| Hosting
```

---

## Local Development

1. **Install dependencies**:
   ```powershell
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Firebase Web App credentials:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
3. **Run the dev server**:
   ```powershell
   npm run dev
   ```
4. **Run tests & production build**:
   ```powershell
   npm test
   npm run build
   ```

---

## Firebase & CI/CD Deployment

- **Firestore Rules & Indexes**:
  ```powershell
  npx firebase-tools deploy --only firestore
  ```
- **Automatic Hosting Deploys**: Every push to `main` triggers `.github/workflows/firebase-hosting-merge.yml` to build and deploy `dist/` to Firebase Hosting.
- **Service Suspension Toggle**:
  - Set `VITE_SITE_SUSPENDED=true` in GitHub Actions Secrets and run `gh workflow run firebase-hosting-merge.yml` (or set `settings/site.status = "suspended"` in Firestore) to display the **Service Temporarily Down** screen.

---

## Project Structure

```text
├── .github/workflows/       # GitHub Actions CI/CD for Firebase Hosting
├── public/favicon.svg       # Custom APEX GYM OS SVG favicon
├── src/
│   ├── components/
│   │   ├── Brand/           # ApexLogo SVG component
│   │   ├── Layout/          # AppShell (sidebar, branch selector, dark mode toggle)
│   │   └── Motion/          # ParallaxBanner & GlideReveal scroll animations
│   ├── context/             # AuthContext, GymContext, ThemeContext
│   ├── hooks/               # useAnimatedDelete (3D tile exit animation)
│   ├── lib/                 # Firebase initialization & secondary Auth provisioner
│   ├── pages/               # Dashboard, Gyms, Trainers, Customers, VisitLogs, Analytics, Inventory, Maintenance, Login, ServiceDown
│   ├── services/            # Firestore & data operations
│   ├── types/               # TypeScript domain models
│   └── utils/               # Pure business logic & Vitest unit tests
├── firebase.json            # Firebase Hosting, Firestore, and Emulator config
├── firestore.rules          # Role-based Firestore Security Rules
└── firestore.indexes.json   # Composite Firestore indexes
```
