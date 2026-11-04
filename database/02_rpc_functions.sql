-- ====================================================================
-- LankaHealth Spatial - PostGIS Geospatial Relational Operations (RPC)
-- ====================================================================

-- 1. Radial Buffer Proximity Calculator
-- Determines if device coordinates fall inside any active risk circle.
-- Parameters: user_lng (longitude), user_lat (latitude)
create or replace function check_proximity_alerts(user_lng float, user_lat float)
returns table (
    zone_id uuid,
    title text,
    district text,
    danger_level risk_level,
    distance_meters float,
    radius_meters float
) as $$
begin
    return query
    select
        rz.id as zone_id,
        rz.title,
        rz.district,
        rz.level as danger_level,
        ST_Distance(
            rz.center,
            ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography
        ) as distance_meters,
        rz.radius_meters
    from public.risk_zones rz
    where ST_DWithin(
        rz.center,
        ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography,
        rz.radius_meters
    )
    order by distance_meters asc;
end;
$$ language plpgsql security definer;

-- 2. Web Grid Bounding Box Filter
-- Efficiently extracts incident reports falling within the viewer's active map viewport.
-- Returns coordinates as separate lat and lng floats for frictionless frontend map rendering.
create or replace function get_visible_outbreaks(
    min_lng float,
    min_lat float,
    max_lng float,
    max_lat float
)
returns table (
    id uuid,
    created_at timestamp with time zone,
    report_type text,
    description text,
    status report_status,
    lat float,
    lng float
) as $$
begin
    return query
    select
        obr.id,
        obr.created_at,
        obr.report_type,
        obr.description,
        obr.status,
        ST_Y(obr.location::geometry) as lat,
        ST_X(obr.location::geometry) as lng
    from public.outbreak_reports obr
    where obr.location && ST_MakeEnvelope(min_lng, min_lat, max_lng, max_lat, 4326)::geography
    order by obr.created_at desc
    limit 1000;
end;
$$ language plpgsql security definer;

-- 3. Outbreak Summary by District & Risk Level (Analytics RPC)
create or replace function get_district_outbreak_summary()
returns table (
    district text,
    total_reports bigint,
    suspected_cases bigint,
    breeding_sites bigint,
    pending_actions bigint
) as $$
begin
    return query
    select
        coalesce(rz.district, 'Unassigned') as district,
        count(obr.id) as total_reports,
        count(case when obr.report_type = 'suspected_case' then 1 end) as suspected_cases,
        count(case when obr.report_type = 'breeding_site' then 1 end) as breeding_sites,
        count(case when obr.status in ('pending', 'investigating') then 1 end) as pending_actions
    from public.outbreak_reports obr
    left join lateral (
        select r.district
        from public.risk_zones r
        order by ST_Distance(obr.location, r.center) asc
        limit 1
    ) rz on true
    group by coalesce(rz.district, 'Unassigned')
    order by total_reports desc;
end;
$$ language plpgsql security definer;

