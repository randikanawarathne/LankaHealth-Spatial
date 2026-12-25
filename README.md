# LankaHealth Spatial

A map-based demo for reporting and tracking dengue risk areas in Sri Lanka. Health officers see incidents on a map, and citizens can report one and check whether they are near a risk area.

**Live demo:** https://lankahealthspatial.vercel.app

> **This is a student project, not an official health service.** All incidents and risk areas are made-up sample data.

## What it does

- **Map:** shows incidents and risk areas with Leaflet, and filters them by status and district.
- **Nearby alerts:** checks whether a location falls inside a risk area. PostGIS does this in the database (`ST_DWithin`). Without a database, the browser uses the haversine formula.
- **Reporting:** adds an incident using the device location. Reports made offline wait in the browser until the connection returns.
- **Languages:** English and Sinhala.

## Built with

- **Web:** React, TypeScript, Vite, Tailwind CSS and Leaflet
- **Database:** Supabase (PostgreSQL) with PostGIS
- **Mobile prototype:** React Native with Expo

## Run the web app

```bash
cd web
npm install
npm run dev
```

It starts with the sample data, so no database is needed. To use Supabase, run the three files in `database/` in order, then set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `web/.env`. See [database/README.md](database/README.md).

## Known limits

- **Access rules are for demos only.** Anyone can add reports and read profiles, and any signed-in user can edit risk areas. Tighten the policies in `database/01_schema.sql` before storing real data.
- **Status changes stay in the browser.** The database has no rule that allows updating a report.
- **There are no automated tests yet.**
