# ABSS Take-Home Assessment — Requirements Specification

**Project:** Logistics & Delivery Route Dispatch Console  
**Role:** Frontend / React.js Developer  
**Deadline:** 30 December 2026, 02:00 PM BST  
**Submission:** Email to `info@abss.tech` with subject `"Take-home Assessment for React Js Developer Position"` containing:
1. Public GitHub repository link
2. Deployed live preview URL (Vercel, Netlify, or Firebase Hosting)

---

## 1. Project Overview & Objective

Build a single-page **Logistics & Delivery Route Dispatch Console** in **React** using **Material UI (MUI)**. The application models a last-mile delivery workflow connecting two operational roles:
- **Dispatch Manager (`admin`):** Assigns incoming parcels to the active driver queue, monitors all shipments, and updates delivery priorities/statuses.
- **Delivery Driver (`user`):** Organizes and reorders their assigned delivery route, inspects parcel manifests, and marks stops as delivered or failed.

No custom backend or database is required. Users authenticate via **Firebase Authentication**, initial shipment records are hydrated from **DummyJSON**, and **Redux Toolkit (RTK)** acts as the live, persistent client-side database (optionally synced to `localStorage`) so changes made by an Admin immediately reflect in the Normal User's view.

---

## 2. Required Technical Stack & Constraints

| Area | Requirement |
| --- | --- |
| **Core Framework & UI** | React (TypeScript preferred; JavaScript accepted) + Material UI (`@mui/material`, `@mui/icons-material`, optionally `@mui/x-data-grid`). Consistent use of MUI theming, layout primitives (`Box`, `Grid`, `Stack`, `Paper`), and component system. |
| **Authentication** | Firebase Authentication (Email/Password sign-in). Provide pre-configured demo credentials or a one-click **"Fill Demo Credentials"** helper on `/login` for both roles. |
| **State Management (Mock DB)** | Redux Toolkit (RTK). All shipment assignments, route sequences, statuses, and priority changes must live in the Redux store (syncing to `localStorage` recommended so state survives reloads and role switches). |
| **Mock API & Seed Data** | DummyJSON (`https://dummyjson.com`). Use built-in endpoints; if extra endpoints or custom shapes are needed, use DummyJSON's Custom API feature (`https://dummyjson.com/docs/custom`) instead of a separate backend. |
| **Strict 3-Page Route Architecture** | Exactly three primary routes: `/login`, `/workspace` (Normal User / Driver), and `/admin` (Admin / Dispatch Manager). |

---

## 3. Mock Data Seeding Specification (DummyJSON)

On initial application load (when the Redux store is empty), fetch and merge records from DummyJSON endpoints to construct the initial list of shipments:

1. **Recipient & Address Data:**  
   `GET https://dummyjson.com/users?limit=25`  
   Extract:
   - `id`, `firstName`, `lastName`, `phone`
   - `company.name`
   - Nested address: `address.address`, `address.city`, `address.state`, `address.postalCode`

2. **Parcel Manifest Data:**  
   `GET https://dummyjson.com/carts?limit=20`  
   - Map each cart 1-to-1 to a user record.
   - Use `cart.products` (item titles, quantities, prices) as the parcel contents/manifest.
   - Use `cart.discountedTotal` as the Cash-on-Delivery (**COD**) amount.

3. **Custom API Endpoints (Optional):**  
   Use DummyJSON's Custom API builder (`https://dummyjson.com/docs/custom`) if any additional mock endpoints (e.g., simulated status updates, hub metadata, driver profiles) are needed.

4. **Client-Side Enrichment Fields (Redux):**  
   Augment each merged shipment object in Redux with:
   - `trackingId`: string (e.g., `TRK-1001`)
   - `assignedDriverId`: string | null (`null` for unassigned pool, or mapped to test driver UID)
   - `routeOrder`: number (integer)
   - `status`: `'Unassigned' | 'Out for Delivery' | 'Delivered' | 'Failed'`
   - `priority`: `'Standard' | 'Express' | 'Fragile'`
   - `driverNote`: string

---

## 4. Functional & UI Requirements

### Page 1: Authentication & Role Routing (`/login`)
- **Firebase Login:** Clean Material UI login card with `TextField` validation, loading state indicators, and MUI `Alert` error feedback for invalid credentials.
- **Demo Helper:** Pre-configured demo credentials or one-click **"Fill Demo Credentials"** helper for both Admin and Driver roles.
- **Role-Based Access Control (RBAC):**
  - Map authenticated Firebase accounts to two roles: `'admin'` (e.g., `admin@dispatch.demo`) and `'user'` (e.g., `driver@dispatch.demo`).
  - Automatically redirect `'admin'` users to `/admin` and `'user'` accounts to `/workspace` after login.
- **Strict URL Route Guards:**
  - Unauthenticated visitors accessing `/workspace` or `/admin` must be redirected to `/login`.
  - If a Normal User manually navigates to `/admin` via the browser URL bar, immediately redirect them to `/workspace` (or show an unauthorized notice).
- **Role Switching Convenience:** Clear **Logout** action in a shared MUI `AppBar` so reviewers can easily switch between Admin and Driver accounts to verify live Redux state synchronization.

### Page 2: Delivery Driver Workspace (`/workspace` — Normal User)
- **Live Route Summary KPIs:** Derived Redux metrics at the top using MUI `Card`/`Paper`:
  - `Assigned Stops Count`
  - `Completed Deliveries` (e.g., `1/3`)
  - `Remaining COD Cash to Collect`
- **Interactive Drag-and-Drop Route Sequencing:**
  - Display shipments assigned to the logged-in driver.
  - Drag and drop stops vertically to reorder the delivery route sequence, dynamically updating `routeOrder` indices in Redux.
- **Expandable Parcel Manifests:**
  - Each stop row/card cleanly displays recipient info and truncated street address.
  - Expandable section (MUI `Collapse`) or `Drawer` revealing the nested list of DummyJSON cart products (`item title`, `quantity`, `unit price` / `subtotal`).
- **Delivery Execution Actions:**
  - Interactive actions to mark a stop as `'Delivered'` or `'Failed'` (with status Chips).
  - Marking a stop as `'Failed'` must open an MUI `Dialog`/modal prompting for a brief failure reason/note (e.g., `'Customer unavailable'`) saved to Redux (`driverNote`).

### Page 3: Dispatch Manager Console (`/admin` — Admin Only)
- **Split-Screen Drag-and-Drop Dispatch Board:**
  - Left panel: **Unassigned Shipments Pool**
  - Right panel: **Active Driver Queue**
  - Dragging a shipment from the pool into the driver's queue assigns it (sets `assignedDriverId` and `status` to `'Out for Delivery'`) so it immediately appears on `/workspace`.
- **High-Density Master Shipment Table:**
  - Render all shipments in an operational table (MUI `Table` or `DataGrid`) with at least 9 columns (10 shown in wireframe):
    1. `Tracking ID`
    2. `Recipient` (with Company)
    3. `Phone`
    4. `Full Street Address`
    5. `City / Postal Code`
    6. `Manifest Items Summary`
    7. `COD Total`
    8. `Priority`
    9. `Status`
    10. `Actions` (e.g., `View Cart`)
- **Table Overflow & Layout Discipline:**
  - Long addresses and multi-item parcel summaries must **not** break table row heights or distort column widths.
  - Implement horizontal scrolling (`TableContainer`) with **sticky/pinned key columns** (`Tracking ID` pinned left, `Actions` pinned right).
  - Use text truncation (`noWrap`) with MUI `Tooltip`/`Popover` to inspect full values cleanly, plus responsive behavior.
- **Search, Multi-Filter & Inline Editing:**
  - Instant search by `Tracking ID` or `Recipient`.
  - MUI `Select`/`Chip` filters for `Status`, `Priority`, and `City`.
  - Inline editing of shipment `Priority` (`'Standard'`, `'Express'`, `'Fragile'`) and `Status` directly within the table.

---

## 5. Visual Design & UI Guidance

- Reference wireframes are conceptual guides; apply thoughtful MUI theming, color hierarchy, visual polish, and micro-interactions using idiomatic MUI components.
- Key wireframe cues:
  - **Admin (`/admin`):** Shared AppBar with role badge (`Admin: Dispatch Manager`), email, and Logout; informational banner; 2-column drag-and-drop board above the full-width Master Shipment Table with search bar and Status/Priority/City filter dropdowns.
  - **Driver (`/workspace`):** Shared AppBar with role badge (`Normal User: Delivery Driver`), email, and Logout; informational banner; 3 KPI summary cards; numbered draggable route cards with manifest collapse/table (`Product Title`, `Qty`, `Unit Price`, `Subtotal`), `Deliver` / `Fail` buttons, green completed state, and `Report Failed Delivery` modal.

---

## 6. Evaluation Criteria & Weights

| Evaluation Area | Weight | Focus |
| --- | --- | --- |
| **Table & Overflow Engineering** | **25%** | Wide MUI table handling, long text truncation, Tooltips/Popovers, sticky columns, expandable nested rows/manifests, zero layout breakage. |
| **Drag-and-Drop UX & Logic** | **25%** | Smooth, bug-free cross-container assignment (Admin) and vertical route reordering (Driver) with accurate Redux index updates. |
| **Redux Architecture & Sync** | **20%** | Normalized state design, memoized selectors for KPIs/filters, clean async thunk seeding, instant cross-role state consistency. |
| **MUI Craft, UX & Route Guards** | **15%** | Thoughtful MUI theming/creativity, user-friendly interactions, proper Firebase Auth lifecycle handling, airtight route guards. |
| **Code Quality & Documentation** | **15%** | Modular component structure, clean separation of business logic from UI, edge-case handling, clear setup instructions in `README.md`. |

---

## 7. Repository & Documentation Deliverables

- **`.env.example`:** Template containing all required Firebase environment variables.
- **`README.md`:**
  - Clear local setup & run instructions.
  - Firebase environment variable setup guide.
  - Exact email/password credentials for both **Admin** and **Normal User** test accounts.
- **Public GitHub Repo & Live URL:** Deployed to Vercel, Netlify, or Firebase Hosting and submitted before **30 December 2026, 02:00 PM BST**.
