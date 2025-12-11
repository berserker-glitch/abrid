## ABRID PRO – Fast-Service Garage Dashboard

**ABRID PRO** is a lightweight workshop dashboard for small garages.  
It helps you **track fast‑service jobs (vidange, pneus, freins, etc.)**, manage **vehicles and clients**, and keep a clean **service history** – all on a modern, responsive interface.

The UI is currently in **French** and tailored to a Moroccan garage context (e.g. `matricule` formats, DH currency), but the stack and architecture are generic enough to reuse for any automotive workshop.

---

### Table of Contents

- **Overview**
- **Main Features**
- **Screens & User Flows**
- **Technical Stack & Architecture**
- **Data Model**
- **HTTP API**
- **Getting Started (Local Setup)**
- **Development, Build & Deployment**
- **Customization & Next Steps**

---

## Overview

- **Purpose**: Centralize the daily operations of a garage:
  - Follow vehicles currently in service.
  - Create “fast service” tickets in a few clicks.
  - See revenue and activity KPIs at a glance.
  - Keep a full history of interventions per vehicle and client.
- **Form factor**: Web app optimized for **desktop** with a polished **mobile layout** (bottom navigation + floating action button).
- **Persistence**: Data stored in a simple **JSON file** (`db.json`) on the server side, making it easy to inspect, back up, or reset.

---

## Main Features

- **Dashboard**
  - **Daily revenue (Recette du jour)** in DH.
  - **Active cars** currently “En cours”.
  - **Pending reminders** (placeholder KPI to later plug SMS or email reminders).
  - **Last 5 logs** with matricule, vehicle, service, time, and status badge.

- **Service Rapide**
  - Preset cards for common services: **Vidange, Pneus, Freins, Batterie, Climatisation, Diagnostic**.
  - Each card opens a **“Nouveau Ticket”** modal pre‑filled with the chosen service type.
  - Dedicated **Nouveau Ticket** button for generic services.

- **Véhicules**
  - Search vehicles by **matricule** or **make**.
  - See vehicle cards with:
    - Client name.
    - Last known mileage.
    - Number of interventions.
  - Create a **new client + vehicle** in one form:
    - Client name & phone.
    - Matricule, mileage, make, model.
  - Open a detailed **Car History Drawer** showing the full service history for a selected matricule.

- **Clients**
  - Search clients by **name** or **phone**.
  - See per‑client cards including:
    - Number of vehicles.
    - Number of visits.
    - Maximum mileage across their vehicles.
    - List of their cars with make, model, and matricule.

- **Historique**
  - Full list of all **service logs** with:
    - Matricule, vehicle, service, date & time, status.
  - Filter by matricule via URL query parameter (`?matricule=...`).
  - Status badges for **En cours**, **Terminé**, and **En attente**.
  - Placeholder actions (e.g. “Exporter CSV”) to be implemented later.

- **Réglages**
  - Static profile section (name of garage & manager).
  - Placeholder toggles for **SMS notifications** and **language**.
  - “Zone Danger” section with a **Déconnexion** destructive button (placeholder for authentication).

---

## Screens & User Flows

### 1. Daily Operations (Fast Service)

1. The operator goes to **Service Rapide**.
2. Clicks a card like **Vidange** or **Pneus** (or uses “Nouveau Ticket”).
3. The **Add Service** modal (from `AddServiceModal`) opens:
   - They choose the matricule and service details.
   - Submits, which calls the API to:
     - Create a **log** entry.
     - Update the car mileage.
4. The new log appears on:
   - **Dashboard** (in the recent logs table).
   - **Historique** (global history).
   - **Car history** (for that matricule).

### 2. Onboarding a New Client & Vehicle

1. The operator goes to **Véhicules**.
2. Clicks **Nouveau Client**.
3. Fills client info (name, phone) and vehicle info (matricule, mileage, make, model).
4. On submit:
   - POST `/api/clients` creates **Client** and **Car** in the JSON database.
   - The UI refreshes and the new vehicle appears in the list.
5. Future services for that car will be linked by matricule.

### 3. Checking a Client Profile

1. The operator goes to **Clients**.
2. Uses the search bar (name or phone).
3. Opens the client card:
   - Sees summarised stats: number of vehicles, visits, max mileage.
   - Sees the list of all vehicles with matricule.

---

## Technical Stack & Architecture

- **Frontend**
  - **React** 19 with **TypeScript**.
  - **Vite** as the build tool.
  - **React Router DOM** for SPA routing.
  - Styling:
    - Tailwind utility classes (see `tailwind.config.js` and `src/index.css` / `src/App.css`).
    - Custom UI components in `src/components/ui` (`Button`, `Card`, `Badge`, `Input`).
  - Icons via **lucide-react**.

- **Backend**
  - **Express** server (see `server.js`).
  - **CORS** enabled for flexibility.
  - Serves:
    - **JSON API** under `/api/*`.
    - **Static frontend** from the Vite build (`dist/`).
  - Uses `db.json` as a simple **file‑based database**.

- **State Management**
  - Custom **context + hooks** in `src/context/StoreContext.tsx`.
  - On load, the app calls `/api/db` to hydrate:
    - `clients`, `cars`, and `logs`.
  - Exposes helpers:
    - `createClientAndCar`, `addLog`, `updateLogStatus`, `getCarByMatricule`, `getClientById`.
    - Derived KPIs: `dailyRevenue`, `activeCars`, `pendingReminders`.

- **Routing**
  - Root layout in `src/components/Layout.tsx`.
  - Nested routes in `src/App.tsx`:
    - `/` → `Dashboard`
    - `/service-rapide` → `ServiceRapide`
    - `/vehicules` → `CarsPage`
    - `/clients` → `ClientsPage`
    - `/historique` → `History`
    - `/reglages` → `Settings`
  - SPA fallback in Express: any non‑`/api/*` path returns `dist/index.html`.

---

## Data Model

All data is stored in `db.json` at the project root. The server reads and writes this file on each API call.

- **Client**
  - `id: string` – UUID.
  - `name: string`.
  - `phone: string`.
  - `createdAt: string` – ISO date.

- **Car**
  - `matricule: string` – the license plate (unique identifier).
  - `clientId: string` – foreign key to `Client.id`.
  - `make: string`.
  - `model: string`.
  - `mileage: number`.
  - `createdAt: string` – ISO date.

- **Log**
  - `id: string` – UUID.
  - `matricule: string` – links back to `Car.matricule`.
  - `service: string` – e.g. `Vidange`, `Pneus`.
  - `status: 'En cours' | 'Terminé' | 'En attente'`.
  - `date: string` – ISO date of the intervention.
  - `price: number` – service price in DH.
  - `mileageAtService: number` – mileage at the time of service.

The server includes logic to:

- **Migrate older schemas** (e.g. legacy `vehicles` field) into the current `{ clients, cars, logs }` structure.
- **Normalize logs** so missing fields get default values.

---

## HTTP API

All endpoints are mounted under `/api`.

- **GET `/api/db`**
  - Returns the full database:
    - `{ clients: Client[], cars: Car[], logs: Log[] }`
  - Used by the React store to hydrate initial state.

- **POST `/api/clients`**
  - **Body**:
    ```json
    {
      "name": "Client Name",
      "phone": "06...",
      "car": {
        "matricule": "12345 ب 6",
        "make": "Dacia",
        "model": "Dokker",
        "mileage": 120000
      }
    }
    ```
  - Creates a new `Client` and a new `Car` linked by `clientId`.
  - **Validations**:
    - Fails with `400` if a car with the same `matricule` already exists.

- **POST `/api/logs`**
  - **Body**:
    ```json
    {
      "matricule": "12345 ب 6",
      "service": "Vidange",
      "price": 350,
      "newMileage": 125000
    }
    ```
  - Creates a new `Log` for the car.
  - Updates the car’s `mileage` to `max(currentMileage, newMileage)`.

- **PATCH `/api/logs/:id`**
  - **Body**:
    ```json
    {
      "status": "Terminé"
    }
    ```
  - Updates the `status` of a log (`En cours`, `Terminé`, or `En attente`).

---

## Getting Started (Local Setup)

### Prerequisites

- **Node.js** 18+ (recommended).
- **npm** (comes with Node).

### 1. Install dependencies

```bash
npm install
```

### 2. Seed or prepare the database (optional)

- There is a seed script in `scripts/seed.js` which can initialize `db.json`:

```bash
npm run seed
```

- If `db.json` does not exist, the server will create an empty structure:
  - `{ clients: [], cars: [], logs: [] }`

### 3. Build the frontend

The Express server serves the built frontend from `dist/`, so you need a build:

```bash
npm run build
```

This will:
- Type‑check the TypeScript sources.
- Build the React app into `dist/` using Vite.

### 4. Start the server

```bash
npm start
```

or equivalently:

```bash
npm run dev
```

By default the server listens on **`http://localhost:3001`** and:

- Serves the SPA at `/` from `dist/index.html`.
- Exposes the JSON API at `/api/*`.

Open your browser at `http://localhost:3001` to use ABRID PRO.

---

## Development, Build & Deployment

### NPM Scripts

- **`npm run dev`**: Starts the Express server (`server.js`) on port `3001`, serving `dist/` and the API.
- **`npm run build`**: Runs `tsc -b` then `vite build` to compile the TypeScript front‑end and generate the production bundle.
- **`npm run preview`**: Starts Vite’s static preview server for the built frontend (does **not** run the Express API).
- **`npm run lint`**: Runs ESLint on the codebase.
- **`npm run seed`**: Executes `scripts/seed.js` to (re)populate `db.json`.

### Typical Dev Workflow

1. Run `npm install` once.
2. During active UI development you can:
   - Use **`vite` dev server** manually (if you add a script such as `"vite": "vite"`), or
   - Build occasionally with `npm run build` and run `npm run dev` to test the app end‑to‑end through Express.
3. For production or a demo server:
   - Run `npm run build`.
   - Run `npm start` behind a reverse proxy or process manager (PM2, systemd, etc.).

---

## Customization & Next Steps

- **Change branding**
  - Update logo and brand name in `Layout.tsx` (sidebar and mobile header).
  - Adjust colors via Tailwind config and global CSS.

- **Extend data model**
  - Add new fields to `Client`, `Car`, or `Log` in `StoreContext.tsx` and `server.js`.
  - Update `db.json` and any seed data accordingly.

- **Add authentication**
  - Protect Express routes with a simple middleware (e.g. token or session).
  - Wire the **“Déconnexion”** button in the `Settings` page to clear the session.

- **Real notifications**
  - Replace the placeholder **“Notifications SMS”** switch with a real integration (Twilio, local SMS gateway, etc.).
  - Use the `pendingReminders` KPI as a real count of upcoming recommended services.

- **Internationalization**
  - Introduce an i18n library (e.g. `react-i18next`) and translate texts.
  - Wire the language selector in **Réglages** to the i18n system.

If you plan to evolve this into a production tool, consider:

- Replacing the JSON file database with a **real database** (PostgreSQL, MySQL, SQLite, etc.).
- Adding **user accounts & permissions** (mechanics vs admins).
- Implementing **backups** and export features (CSV / PDF).

---

## License

This project is currently provided **as‑is** for internal / personal use.  
Add a formal license here (MIT, proprietary, etc.) depending on how you intend to distribute ABRID PRO.


