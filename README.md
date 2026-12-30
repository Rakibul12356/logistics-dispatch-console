# Logistics & Delivery Route Dispatch Console

A single-page **Last-Mile Logistics & Delivery Route Dispatch Console** built with **React**, **TypeScript**, **Material UI (MUI)**, **Tailwind CSS v4**, **Redux Toolkit / RTK Query + Axios**, **React Router DOM v7**, **Firebase Authentication**, and **DummyJSON**.

- **Repository:** https://github.com/Rakibul12356/logistics-dispatch-console
- **Live Preview:** https://logistics-dispatch-console-delta.vercel.app

---

## Demo Test Accounts

Use these pre-configured Firebase Authentication accounts (or click the one-click **Fill Admin Demo** / **Fill Driver Demo** helpers on `/login`):

| Role | Email | Password | Landing Route |
| --- | --- | --- | --- |
| **Dispatch Manager (Admin)** | `admin@dispatch.demo` | `Password123!` | `/admin` |
| **Delivery Driver (Normal User)** | `driver@dispatch.demo` | `Password123!` | `/workspace` |

> Switching accounts: Use the **Logout** button in the top `AppBar` to switch between Admin and Driver accounts and observe live Redux + `localStorage` state synchronization across roles.

---

## Tech Stack

- **Core:** React 19, TypeScript, Vite
- **UI & Styling:** Material UI (`@mui/material`, `@mui/icons-material`), Tailwind CSS v4 (layered cleanly after `@layer mui`)
- **Routing:** React Router DOM v7 (`<BrowserRouter>`, `<Routes>`, `<Route>`, `<Navigate>`, `<Outlet>`)
- **State & API Layer:** Redux Toolkit (`createEntityAdapter` normalized state, `createSlice`, `createAsyncThunk`, memoized `createSelector` for KPIs and filters), RTK Query (`createApi` with custom Axios `baseQuery`), Axios (`axiosInstance`), `localStorage` state persistence
- **Authentication:** Firebase Authentication (Email/Password + `onAuthStateChanged` session lifecycle)
- **Seed Data:** DummyJSON REST API (`GET /users?limit=25` & `GET /carts?limit=20`)

---

## Local Setup Instructions

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Rakibul12356/logistics-dispatch-console.git
cd logistics-dispatch-console
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Firebase Web App credentials:
```bash
cp .env.example .env
```

Required variables in `.env`:
```env
VITE_API_BASE_URL=https://dummyjson.com

VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Firebase Authentication Setup
1. Open the [Firebase Console](https://console.firebase.google.com) and select/create a project.
2. Navigate to **Build → Authentication → Sign-in method** and enable **Email/Password**.
3. Under **Authentication → Users**, create the two demo accounts:
   - `admin@dispatch.demo` / `Password123!`
   - `driver@dispatch.demo` / `Password123!`
4. *(For production hosting)* Add your deployed domain (e.g., `*.vercel.app` or `*.netlify.app`) to **Authentication → Settings → Authorized domains**.

### 4. Run Locally & Build
```bash
npm run dev        # Start development server
npm run typecheck  # Run TypeScript check
npm run build      # Production build
npm run preview    # Preview production build
```

---

## Architecture & Implemented Features

### Strict 3-Route RBAC Architecture
- **`/login`** — Material UI login form with validation, loading state, Firebase error feedback (`Alert`), and one-click demo credential helpers. Authenticated users visiting `/login` redirect automatically to their role's console.
- **`/admin` (Admin Only)** — Protected by `ProtectedRoute` (`allowedRoles={['admin']}`). Unauthenticated visitors redirect to `/login`; Normal Users redirect to `/workspace`.
- **`/workspace` (Driver / Normal User)** — Protected by `ProtectedRoute` (`allowedRoles={['user']}`).

### DummyJSON Seeding & Redux Sync
- On initial load (when Redux / `localStorage` is empty), `seedShipments` fetches `users?limit=25` and `carts?limit=20` via Axios, maps each cart 1-to-1 to a user record, and enriches each shipment with `trackingId` (`TRK-1001`..`TRK-1020`), `assignedDriverId`, `routeOrder`, `status`, `priority`, and `driverNote`.
- All Admin assignments, inline priority/status edits, route reorderings, and driver delivery updates live in a normalized Redux store (`createEntityAdapter`) and sync to `localStorage` (`abss_dispatch_shipments_v2`).

### Dispatch Manager Console (`/admin`)
- **Split-Screen Drag-and-Drop Dispatch Board:** Drag shipments between **Unassigned Shipments Pool** and **Active Driver Queue** (plus quick assign/unassign icon actions).
- **High-Density Master Shipment Table:** 10 columns with horizontal scrolling, **sticky/pinned `Tracking ID` (left) and `Actions` (right)** columns, **expandable nested manifest rows** (`Collapse`), `noWrap` truncation with MUI `Tooltip`s and click-to-open `Popover`, instant search, multi-filter (`Status`, `Priority`, `City`), inline `Priority` & `Status` editing, and a **View Cart** manifest dialog.

### Delivery Driver Workspace (`/workspace`)
- **Live KPI Cards:** Memoized selectors computing `Assigned Stops`, `Completed Deliveries`, and `Remaining COD Cash`.
- **Interactive Route Sequencing:** Drag and drop route stop cards vertically (plus keyboard/button Up & Down controls) to update `routeOrder` in Redux.
- **Expandable Parcel Manifests:** Toggle `Manifest (N)` on any stop card to inspect the nested item table (`Product Title`, `Qty`, `Unit Price`, `Subtotal`) inside an MUI `Collapse`.
- **Delivery Actions & Failure Modal:** Mark stops as **Delivered** or **Failed**; marking **Failed** opens an MUI `Dialog` prompting for a required failure reason saved to Redux (`driverNote`).

---

## Folder Structure

```text
src/
├── app/                   # Redux store and typed hooks
├── components/common/     # Reusable UI chips and ToastProvider (MUI Snackbar)
├── config/                # Typed env and Firebase initialization
├── features/
│   ├── auth/              # Auth slice, types, role & error mappers
│   └── shipments/         # Shipments slice, RTK Query API, selectors, mappers
├── layouts/               # Shared AppBar & page layout
├── pages/
│   ├── auth/              # /login
│   ├── admin/             # /admin + DispatchBoard, MasterShipmentTable, ShipmentTableToolbar/Row, CartDialog, NestedManifest
│   └── workspace/         # /workspace + DriverKpiCards, DriverStopCard, FailDeliveryDialog
├── routes/                # AppRouter, ProtectedRoute, routePaths
├── services/              # Axios instance and RTK Query baseApi
└── theme/                 # Material UI theme configuration
```
