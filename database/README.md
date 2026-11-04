# LankaHealth Spatial - Database Setup Guide

This directory houses the complete PostGIS-enabled database layer for **LankaHealth Spatial**.

## Execution Order

When deploying to [Supabase](https://supabase.com/) or standard PostgreSQL:

1. **`01_schema.sql`**
   - Enables the `postgis` extension.
   - Defines `report_status` and `risk_level` enums.
   - Creates `profiles`, `outbreak_reports`, and `risk_zones` tables.
   - Creates GIST spatial indexes on `outbreak_reports.location` and `risk_zones.center`.
   - Enables Row Level Security (RLS) and sets access policies.

2. **`02_rpc_functions.sql`**
   - Deploys `check_proximity_alerts(user_lng float, user_lat float)` for mobile radial proximity push notification triggers.
   - Deploys `get_visible_outbreaks(min_lng float, min_lat float, max_lng float, max_lat float)` for active map bounding box viewport queries.
   - Deploys `get_district_outbreak_summary()` for district-level aggregation.

3. **`03_seed_sri_lanka.sql`**
   - Seeds realistic geospatial points across Sri Lanka:
     - **Colombo** (Borella CMC, Dehiwala, Maradana, Nugegoda)
     - **Gampaha** (Negombo Lagoon, Kelaniya Industrial Zone)
     - **Kandy** (Peradeniya, Kandy Lake)
     - **Galle** (Karapitiya Hospital corridor, Galle Fort)
     - **Kurunegala** (Bus terminal corridor)

## Quick CLI Deployment via psql

```bash
psql "postgresql://postgres:[YOUR-PASSWORD]@[YOUR-DB-HOST]:5432/postgres" -f database/01_schema.sql
psql "postgresql://postgres:[YOUR-PASSWORD]@[YOUR-DB-HOST]:5432/postgres" -f database/02_rpc_functions.sql
psql "postgresql://postgres:[YOUR-PASSWORD]@[YOUR-DB-HOST]:5432/postgres" -f database/03_seed_sri_lanka.sql
```

