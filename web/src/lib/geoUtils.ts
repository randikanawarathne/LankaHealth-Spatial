import { RiskZone, ProximityAlert, OutbreakReport, BoundingBox } from '../types';

/**
 * Calculates geodesic distance between two lat/lng coordinates in meters
 * Mirrors PostGIS ST_Distance(geography, geography)
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth's mean radius in meters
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

/**
 * Client replica of PostGIS check_proximity_alerts RPC
 */
export function checkProximityAlertsClient(
  userLng: number,
  userLat: number,
  zones: RiskZone[]
): ProximityAlert[] {
  const alerts: ProximityAlert[] = [];

  for (const zone of zones) {
    const dist = calculateDistanceMeters(
      userLat,
      userLng,
      zone.center_lat,
      zone.center_lng
    );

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

/**
 * Client replica of PostGIS get_visible_outbreaks RPC
 */
export function filterVisibleOutbreaks(
  reports: OutbreakReport[],
  bbox: BoundingBox
): OutbreakReport[] {
  return reports.filter(
    (r) =>
      r.lng >= bbox.min_lng &&
      r.lng <= bbox.max_lng &&
      r.lat >= bbox.min_lat &&
      r.lat <= bbox.max_lat
  );
}

/**
 * Formats relative time (e.g. "12m ago", "3h ago")
 */
export function formatTimeAgo(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

