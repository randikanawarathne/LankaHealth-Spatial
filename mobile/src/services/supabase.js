import { createClient } from '@supabase/supabase-js';

// Configuration: Replace with your actual Supabase URL & Anon Key or configure via app settings
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key-here';

export const isLiveConfigured = 
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && !SUPABASE_URL.includes('your-project'));

export const supabase = isLiveConfigured 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) 
  : null;

// Baseline Sri Lanka Risk Zones for offline or demo execution
export const INITIAL_ZONES = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    title: 'Colombo CMC - Borella High Risk Cluster',
    district: 'Colombo',
    level: 'critical',
    center_lat: 6.9147,
    center_lng: 79.8778,
    radius_meters: 950.0,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    title: 'Dehiwala Canal Bank Stagnation Buffer',
    district: 'Colombo',
    level: 'high',
    center_lat: 6.8511,
    center_lng: 79.8653,
    radius_meters: 750.0,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    title: 'Negombo Lagoon Drainage Marshland',
    district: 'Gampaha',
    level: 'critical',
    center_lat: 7.2008,
    center_lng: 79.8737,
    radius_meters: 1200.0,
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    title: 'Kandy Lake - Katugastota Valley Perimeter',
    district: 'Kandy',
    level: 'medium',
    center_lat: 7.2906,
    center_lng: 80.6337,
    radius_meters: 850.0,
  },
];

/**
 * 3.2 Mobile Geolocation Code Specification
 * Submits an incident report in WKT format: POINT(lng lat)
 */
export async function submitIncidentReport(lat, lng, type, description) {
  const geojsonPoint = `POINT(${lng} ${lat})`;

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('outbreak_reports')
        .insert([
          {
            report_type: type,
            description: description,
            location: geojsonPoint,
          },
        ])
        .select();

      if (error) {
        console.error('Transmission Failed:', error.message);
        return { success: false, error: error.message };
      }
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  // Local success simulation
  return { 
    success: true, 
    data: [{ id: `rep-${Date.now()}`, report_type: type, description, location: geojsonPoint }] 
  };
}

/**
 * 4.1 Radial Buffer Proximity Calculator
 * Queries whether user coordinate falls inside any active risk circle
 */
export async function checkProximityAlerts(userLng, userLat) {
  if (supabase) {
    try {
      const { data, error } = await supabase.rpc('check_proximity_alerts', {
        user_lng: userLng,
        user_lat: userLat,
      });
      if (!error && Array.isArray(data)) {
        return data;
      }
    } catch (e) {
      console.warn('RPC check_proximity_alerts fallback to local:', e);
    }
  }

  // Client-side Haversine math matching PostGIS ST_DWithin
  const alerts = [];
  for (const zone of INITIAL_ZONES) {
    const dist = calculateDistanceMeters(userLat, userLng, zone.center_lat, zone.center_lng);
    if (dist <= zone.radius_meters) {
      alerts.push({
        zone_id: zone.id,
        title: zone.title,
        district: zone.district,
        danger_level: zone.level,
        distance_meters: Math.round(dist),
        radius_meters: zone.radius_meters,
      });
    }
  }
  return alerts.sort((a, b) => a.distance_meters - b.distance_meters);
}

function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

