-- ====================================================================
-- LankaHealth Spatial - Sri Lanka Geospatial Seed Dataset
-- Includes verified geographic coordinates for high-density dengue vector
-- zones across Western, Central, Southern, and North Western Provinces.
-- ====================================================================

-- 1. Insert Dynamic Geo-Fence Risk Zones
insert into public.risk_zones (id, title, district, level, center, radius_meters) values
(
    '11111111-1111-4111-8111-111111111101',
    'Colombo CMC - Borella High Risk Cluster',
    'Colombo',
    'critical',
    ST_SetSRID(ST_MakePoint(79.8778, 6.9147), 4326)::geography,
    950.0
),
(
    '11111111-1111-4111-8111-111111111102',
    'Dehiwala Canal Bank Stagnation Buffer',
    'Colombo',
    'high',
    ST_SetSRID(ST_MakePoint(79.8653, 6.8511), 4326)::geography,
    750.0
),
(
    '11111111-1111-4111-8111-111111111103',
    'Negombo Lagoon Drainage Marshland',
    'Gampaha',
    'critical',
    ST_SetSRID(ST_MakePoint(79.8737, 7.2008), 4326)::geography,
    1200.0
),
(
    '11111111-1111-4111-8111-111111111104',
    'Kelaniya Industrial Zone Runoff Catchment',
    'Gampaha',
    'high',
    ST_SetSRID(ST_MakePoint(79.9224, 6.9553), 4326)::geography,
    600.0
),
(
    '11111111-1111-4111-8111-111111111105',
    'Kandy Lake - Katugastota Valley Perimeter',
    'Kandy',
    'medium',
    ST_SetSRID(ST_MakePoint(80.6337, 7.2906), 4326)::geography,
    850.0
),
(
    '11111111-1111-4111-8111-111111111106',
    'Galle Karapitiya Medical Zone Radius',
    'Galle',
    'medium',
    ST_SetSRID(ST_MakePoint(80.2291, 6.0654), 4326)::geography,
    650.0
),
(
    '11111111-1111-4111-8111-111111111107',
    'Kurunegala Central Bus Terminal Corridor',
    'Kurunegala',
    'low',
    ST_SetSRID(ST_MakePoint(80.3623, 7.4863), 4326)::geography,
    500.0
)
on conflict (id) do nothing;

-- 2. Insert Baseline Incident Reports (Suspected Cases & Breeding Sites)
insert into public.outbreak_reports (id, report_type, description, status, location, created_at) values
-- Colombo District Outbreaks
(
    gen_random_uuid(),
    'breeding_site',
    'Uncovered construction water collection tank with heavy mosquito larvae presence.',
    'investigating',
    ST_SetSRID(ST_MakePoint(79.8785, 6.9152), 4326)::geography,
    now() - interval '2 hours'
),
(
    gen_random_uuid(),
    'suspected_case',
    'Resident presenting continuous high fever, thrombocytopenia, and joint pain.',
    'action_taken',
    ST_SetSRID(ST_MakePoint(79.8762, 6.9135), 4326)::geography,
    now() - interval '5 hours'
),
(
    gen_random_uuid(),
    'breeding_site',
    'Blocked roadside storm drain overflowing near market stalls in Maradana.',
    'pending',
    ST_SetSRID(ST_MakePoint(79.8656, 6.9319), 4326)::geography,
    now() - interval '30 minutes'
),
(
    gen_random_uuid(),
    'suspected_case',
    'School student hospitalized with suspected severe hemorrhagic fever.',
    'investigating',
    ST_SetSRID(ST_MakePoint(79.8670, 6.8520), 4326)::geography,
    now() - interval '1 day'
),
(
    gen_random_uuid(),
    'breeding_site',
    'Discarded coconut husks and plastic waste retaining rainwater behind residential line.',
    'resolved',
    ST_SetSRID(ST_MakePoint(79.8997, 6.8649), 4326)::geography,
    now() - interval '3 days'
),

-- Gampaha District Outbreaks
(
    gen_random_uuid(),
    'breeding_site',
    'Abandoned boat hull filled with rainwater near Negombo beach road.',
    'pending',
    ST_SetSRID(ST_MakePoint(79.8745, 7.2015), 4326)::geography,
    now() - interval '45 minutes'
),
(
    gen_random_uuid(),
    'suspected_case',
    'Multiple family members reporting sudden onset fever with retro-orbital pain.',
    'action_taken',
    ST_SetSRID(ST_MakePoint(79.8720, 7.1990), 4326)::geography,
    now() - interval '8 hours'
),
(
    gen_random_uuid(),
    'breeding_site',
    'Factory rooftop gutter blockage causing permanent standing water pool.',
    'investigating',
    ST_SetSRID(ST_MakePoint(79.9230, 6.9560), 4326)::geography,
    now() - interval '14 hours'
),

-- Kandy District Outbreaks
(
    gen_random_uuid(),
    'suspected_case',
    'University hostel resident diagnosed with NS1 antigen positive test.',
    'action_taken',
    ST_SetSRID(ST_MakePoint(80.5968, 7.2603), 4326)::geography,
    now() - interval '6 hours'
),
(
    gen_random_uuid(),
    'breeding_site',
    'Unmaintained artificial pond and fountain near botanical garden boundary.',
    'resolved',
    ST_SetSRID(ST_MakePoint(80.6320, 7.2890), 4326)::geography,
    now() - interval '2 days'
),

-- Galle & Southern Outbreaks
(
    gen_random_uuid(),
    'suspected_case',
    'Karapitiya Hospital alert: acute febrile illness cluster detected in ward 7 catchment.',
    'investigating',
    ST_SetSRID(ST_MakePoint(80.2295, 6.0650), 4326)::geography,
    now() - interval '3 hours'
),
(
    gen_random_uuid(),
    'breeding_site',
    'Scrap metal yard with hundreds of unstacked discarded tires exposed to monsoon rain.',
    'pending',
    ST_SetSRID(ST_MakePoint(80.2205, 6.0540), 4326)::geography,
    now() - interval '1 hour'
);

