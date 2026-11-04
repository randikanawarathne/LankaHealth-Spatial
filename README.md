# 🗺️ LankaHealth Spatial

**Production-Ready Public Health GIS Ecosystem for Vector Surveillance in Sri Lanka**

[![PostGIS](https://img.shields.io/badge/PostGIS-3.4-336791.svg?logo=postgresql&logoColor=white)](https://postgis.net/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E.svg?logo=supabase&logoColor=white)](https://supabase.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018%20+%20Vite%20+%20Tailwind-61DAFB.svg?logo=react&logoColor=black)](https://react.dev/)
[![Leaflet](https://img.shields.io/badge/Maps-Leaflet%20GIS-199900.svg?logo=leaflet&logoColor=white)](https://leafletjs.com/)

---

## 📌 Project Overview

**LankaHealth Spatial** is a dual-platform geographic information system (GIS) engineered to track, visualize, and mitigate vector-borne diseases like dengue across Sri Lanka. The ecosystem pairs:

1. **Enterprise Health Management Suite (Web Portal)**: A high-performance command center for health inspectors and district medical officers featuring live CartoDB Dark Matter GIS mapping, PostGIS viewport bounding-box queries (`ST_MakeEnvelope`), and dynamic multi-criteria filter matrices.
2. **Citizen Field Utility (Mobile View / PWA)**: A mobile client enabling single-tap geo-tagged incident reporting, real-time background radial proximity alerts (`ST_DWithin`), and offline staging memory cache for remote rural regions.
3. **PostGIS Relational Engine**: Scalable spatial storage on Supabase/PostgreSQL with GIST spatial indexing and database-level RPC functions.

---

## 🗂️ Repository Structure

```
LankaHealth Spatial/
├── database/
│   ├── 01_schema.sql         # PostGIS extension, enums, profiles, outbreak_reports, risk_zones, GIST indexes, RLS
│   ├── 02_rpc_functions.sql   # check_proximity_alerts (radial math) & get_visible_outbreaks (viewport bbox)
│   ├── 03_seed_sri_lanka.sql  # High-density dengue vectors across Colombo, Gampaha, Kandy, Galle, Kurunegala
│   └── README.md              # Database setup and psql execution instructions
│
├── web/                      # Web & Mobile PWA Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx             # Dual-platform switcher & DB status
│   │   │   ├── MapView.tsx            # Leaflet interactive GIS map with real-time symbology
│   │   │   ├── MetricsCards.tsx       # KPI telemetry (Latency SLA, Hotspots, Containment)
│   │   │   ├── IncidentTable.tsx      # Triage logs, filter matrix & lifecycle status changes
│   │   │   ├── CitizenMobileView.tsx  # Mobile phone emulator (Single-tap GPS, Proximity alert, Offline sync)
│   │   │   └── SupabaseConfigModal.tsx# Database connection manager & seed re-loader
│   │   ├── lib/
│   │   │   ├── geoUtils.ts    # Geodesic Haversine math, BBox calculations, and formatting
│   │   │   ├── mockSeed.ts    # Sri Lanka geospatial seed dataset
│   │   │   └── supabase.ts    # Supabase JS client with offline persistence
│   │   ├── types.ts           # Domain models & TypeScript interfaces
│   │   ├── App.tsx            # Main shell uniting Web Suite and Mobile App
│   │   └── main.tsx           # React entry point
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Database Deployment

You can deploy the SQL scripts directly in the [Supabase Dashboard SQL Editor](https://supabase.com/) or via standard `psql`:

```bash
# 1. Initialize schema, tables, GIST indexes, and RLS policies
psql "$DATABASE_URL" -f database/01_schema.sql

# 2. Deploy PostGIS RPC functions
psql "$DATABASE_URL" -f database/02_rpc_functions.sql

# 3. Seed verified Sri Lankan outbreak locations and risk geofences
psql "$DATABASE_URL" -f database/03_seed_sri_lanka.sql
```

### 2. Running the Web Application

The application comes with the full Sri Lanka dataset pre-seeded and is 100% functional immediately.

```bash
cd web
npm install
npm run dev
```

Visit **`http://localhost:3000`** in your browser.

> [!TIP]
> **Optional Live Supabase Connection:** Click the **"DB / Seed Settings"** button in the top navigation to input your Supabase URL and Anon Key, or define `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `web/.env`.

---

## 🎯 Target Specifications & Core Capabilities

| Target Objective | Traditional Baseline | LankaHealth Spatial Metric |
|---|---|---|
| **Response Latency** | 72 hours | **< 30 minutes** (Instantaneous GPS logging & dispatch) |
| **Field Data Capture** | Paper / Voice calls | **Single-tap hardware GPS logging** + photo attachment |
| **Public Safety Alerts** | Static broadcast / Siloed reports | **Real-time dynamic radial proximity alerts** via `ST_DWithin` |
| **Offline Rural Support** | Lost field reports | **Local staging memory cache** with automatic sync on reconnect |

---

## 📐 PostGIS RPC Functions

### 1. `check_proximity_alerts(user_lng float, user_lat float)`
Computes geodesic distances between the citizen's hardware coordinates and all active `risk_zones` using `ST_DWithin`. If a user steps within the radius (e.g., 950m for Colombo Borella or 1200m for Negombo Lagoon), an immediate warning is delivered to the device.

### 2. `get_visible_outbreaks(min_lng, min_lat, max_lng, max_lat)`
Uses the spatial overlap operator (`location && ST_MakeEnvelope(...)::geography`) to extract only the incidents visible within the user's active browser viewport, minimizing cellular data payload.

---

*LankaHealth Spatial · National Vector Surveillance Platform · Sri Lanka · 2026*

