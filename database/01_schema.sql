-- ====================================================================
-- LankaHealth Spatial - Core Geospatial Database Schema
-- Target Engine: PostgreSQL 14+ with PostGIS 3.0+
-- Platform: Supabase / Self-hosted PostgreSQL
-- ====================================================================

-- 1. Enable PostGIS Extension
create extension if not exists postgis;

-- 2. Domain Specific Enumerations
do $$ begin
    if not exists (select 1 from pg_type where typname = 'report_status') then
        create type report_status as enum (
            'pending',
            'investigating',
            'action_taken',
            'resolved'
        );
    end if;
end $$;

do $$ begin
    if not exists (select 1 from pg_type where typname = 'risk_level') then
        create type risk_level as enum (
            'low',
            'medium',
            'high',
            'critical'
        );
    end if;
end $$;

-- 3. Profiles Table (Citizen, Field Officer, Admin)
create table if not exists public.profiles (
    id          uuid references auth.users on delete cascade primary key,
    updated_at  timestamp with time zone default timezone('utc'::text, now()) not null,
    full_name   text not null,
    role        text default 'citizen' check (role in ('citizen', 'field_officer', 'admin')),
    district    text not null
);

-- 4. Geospatial Incident Log Table
create table if not exists public.outbreak_reports (
    id          uuid default gen_random_uuid() primary key,
    created_at  timestamp with time zone default timezone('utc'::text, now()) not null,
    reporter_id uuid references public.profiles(id) on delete set null,
    report_type text not null check (report_type in ('suspected_case', 'breeding_site')),
    description text,
    image_url   text,
    status      report_status default 'pending' not null,
    location    geography(Point, 4326) not null
);

-- 5. Dynamic Geo-Fence Boundaries Table (Hotspots / Risk Circles)
create table if not exists public.risk_zones (
    id            uuid default gen_random_uuid() primary key,
    created_at    timestamp with time zone default timezone('utc'::text, now()) not null,
    title         text not null,
    district      text not null,
    level         risk_level default 'medium' not null,
    center        geography(Point, 4326) not null,
    radius_meters float not null default 500.0
);

-- 6. Generalized Search Tree (GIST) Spatial Indexes
create index if not exists outbreak_reports_geo_idx
    on public.outbreak_reports using gist(location);

create index if not exists risk_zones_geo_idx
    on public.risk_zones using gist(center);

create index if not exists outbreak_reports_status_idx
    on public.outbreak_reports(status);

create index if not exists outbreak_reports_type_idx
    on public.outbreak_reports(report_type);

-- 7. Row Level Security (RLS) Enablement
alter table public.profiles enable row level security;
alter table public.outbreak_reports enable row level security;
alter table public.risk_zones enable row level security;

-- 8. Granular Security Policies
drop policy if exists "Public Read Outbreaks" on public.outbreak_reports;
create policy "Public Read Outbreaks"
    on public.outbreak_reports for select
    using (true);

drop policy if exists "Public Read Zones" on public.risk_zones;
create policy "Public Read Zones"
    on public.risk_zones for select
    using (true);

drop policy if exists "Public Read Profiles" on public.profiles;
create policy "Public Read Profiles"
    on public.profiles for select
    using (true);

drop policy if exists "Authenticated Inserts Outbreaks" on public.outbreak_reports;
create policy "Authenticated Inserts Outbreaks"
    on public.outbreak_reports for insert
    with check (auth.role() = 'authenticated');

drop policy if exists "Anonymous Demo Inserts Outbreaks" on public.outbreak_reports;
create policy "Anonymous Demo Inserts Outbreaks"
    on public.outbreak_reports for insert
    with check (auth.role() = 'anon');

drop policy if exists "Admin Officer Manage Zones" on public.risk_zones;
create policy "Admin Officer Manage Zones"
    on public.risk_zones for all
    using (auth.role() in ('authenticated', 'service_role'));

