import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { OutbreakReport, RiskZone, ProximityAlert, BoundingBox, ReportStatus, ReportType } from '../types';
import { INITIAL_OUTBREAK_REPORTS, INITIAL_RISK_ZONES } from './mockSeed';
import { checkProximityAlertsClient, filterVisibleOutbreaks } from './geoUtils';

const STORAGE_KEY_REPORTS = 'lankahealth_reports_v1';
const STORAGE_KEY_ZONES = 'lankahealth_zones_v1';
const STORAGE_KEY_OFFLINE_QUEUE = 'lankahealth_offline_queue_v1';
const STORAGE_KEY_CONFIG = 'lankahealth_supabase_config_v1';
const STORAGE_KEY_MAP = 'lankahealth_map_config_v1';

export type MapProvider = 'carto' | 'osm' | 'mapbox';

export interface MapConfig {
  provider: MapProvider;
  mapboxToken?: string;
}

export function getStoredMapConfig(): MapConfig {
  const saved = localStorage.getItem(STORAGE_KEY_MAP);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.provider === 'carto') {
        // Automatically migrate users from carto to osm to avoid Carto's watermark
        return { provider: 'osm', mapboxToken: '' };
      }
      return parsed;
    } catch {}
  }
  return { provider: 'osm', mapboxToken: '' };
}

export function saveStoredMapConfig(cfg: MapConfig) {
  localStorage.setItem(STORAGE_KEY_MAP, JSON.stringify(cfg));
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export function getStoredConfig(): SupabaseConfig {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) return parsed;
    } catch {
      // fallback
    }
  }

  return { url: envUrl, anonKey: envKey };
}

export function saveStoredConfig(config: SupabaseConfig) {
  localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
}

let supabaseInstance: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const cfg = getStoredConfig();
  if (!cfg.url || !cfg.anonKey || cfg.url.includes('your-project')) {
    return null;
  }
  if (!supabaseInstance) {
    try {
      supabaseInstance = createClient(cfg.url, cfg.anonKey);
    } catch (err) {
      console.warn('Failed to initialize Supabase client:', err);
      return null;
    }
  }
  return supabaseInstance;
}

// ---------------- LOCAL PERSISTENCE HELPERS ----------------

function getLocalReports(): OutbreakReport[] {
  const raw = localStorage.getItem(STORAGE_KEY_REPORTS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(INITIAL_OUTBREAK_REPORTS));
    return INITIAL_OUTBREAK_REPORTS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_OUTBREAK_REPORTS;
  }
}

function saveLocalReports(reports: OutbreakReport[]) {
  localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(reports));
}

function getLocalZones(): RiskZone[] {
  const raw = localStorage.getItem(STORAGE_KEY_ZONES);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_ZONES, JSON.stringify(INITIAL_RISK_ZONES));
    return INITIAL_RISK_ZONES;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_RISK_ZONES;
  }
}

// ---------------- DATA LAYER API ----------------

export async function fetchOutbreakReports(): Promise<OutbreakReport[]> {
  const client = getSupabase();
  if (client) {
    try {
      const { data, error } = await client
        .from('outbreak_reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        // Map PostGIS point geometry / geojson if returned
        return data.map((item: any) => {
          let lat = 6.9271;
          let lng = 79.8612;
          // Handle standard coordinates or GeoJSON points
          if (item.location && typeof item.location === 'object') {
            if (item.location.coordinates) {
              lng = item.location.coordinates[0];
              lat = item.location.coordinates[1];
            }
          }
          return {
            id: item.id,
            created_at: item.created_at,
            reporter_id: item.reporter_id,
            report_type: item.report_type,
            description: item.description,
            image_url: item.image_url,
            status: item.status,
            lat: item.lat ?? lat,
            lng: item.lng ?? lng,
            district: item.district || 'Western Province',
          };
        });
      }
    } catch (e) {
      console.warn('Supabase fetch failed, falling back to local dataset:', e);
    }
  }

  return getLocalReports();
}

export async function fetchRiskZones(): Promise<RiskZone[]> {
  const client = getSupabase();
  if (client) {
    try {
      const { data, error } = await client.from('risk_zones').select('*');
      if (!error && data && data.length > 0) {
        return data.map((z: any) => {
          let center_lat = 6.9271;
          let center_lng = 79.8612;
          if (z.center && typeof z.center === 'object' && z.center.coordinates) {
            center_lng = z.center.coordinates[0];
            center_lat = z.center.coordinates[1];
          }
          return {
            id: z.id,
            title: z.title,
            district: z.district,
            level: z.level,
            center_lat: z.center_lat ?? center_lat,
            center_lng: z.center_lng ?? center_lng,
            radius_meters: z.radius_meters || 500,
            created_at: z.created_at,
          };
        });
      }
    } catch (e) {
      console.warn('Supabase zones fetch failed, falling back to local dataset:', e);
    }
  }

  return getLocalZones();
}

/**
 * Submits an incident report matching the specification:
 * async function submitIncidentReport(lat, lng, type, description)
 */
export async function submitIncidentReport(
  lat: number,
  lng: number,
  type: ReportType,
  description: string,
  imageUrl?: string,
  isOffline: boolean = false
): Promise<{ success: boolean; data?: OutbreakReport; error?: string; queued?: boolean }> {
  // If simulated or actual offline
  if (isOffline) {
    queueOfflineReport({ lat, lng, type, description, imageUrl });
    return { success: true, queued: true };
  }

  const client = getSupabase();
  if (client) {
    try {
      const geojsonPoint = `POINT(${lng} ${lat})`;
      const { data, error } = await client
        .from('outbreak_reports')
        .insert([
          {
            report_type: type,
            description: description,
            image_url: imageUrl || null,
            location: geojsonPoint,
          },
        ])
        .select();

      if (error) {
        console.error('Transmission Failed:', error.message);
        // Queue locally on transmission error
        queueOfflineReport({ lat, lng, type, description, imageUrl });
        return { success: false, error: error.message, queued: true };
      }

      // Also update local cache
      const newReport: OutbreakReport = {
        id: data?.[0]?.id || `rep-${Date.now()}`,
        report_type: type,
        description,
        status: 'pending',
        lat,
        lng,
        created_at: new Date().toISOString(),
        image_url: imageUrl,
      };
      const reports = getLocalReports();
      saveLocalReports([newReport, ...reports]);

      return { success: true, data: newReport };
    } catch (err: any) {
      console.warn('Network transmission error, queuing offline:', err);
      queueOfflineReport({ lat, lng, type, description, imageUrl });
      return { success: false, queued: true };
    }
  }

  // Local fallback
  const newReport: OutbreakReport = {
    id: `rep-${Date.now()}`,
    report_type: type,
    description,
    status: 'pending',
    lat,
    lng,
    created_at: new Date().toISOString(),
    image_url: imageUrl,
  };
  const reports = getLocalReports();
  saveLocalReports([newReport, ...reports]);

  return { success: true, data: newReport };
}

export async function updateReportStatus(
  id: string,
  newStatus: ReportStatus
): Promise<boolean> {
  const client = getSupabase();
  if (client) {
    try {
      const { error } = await client
        .from('outbreak_reports')
        .update({ status: newStatus })
        .eq('id', id);
      if (error) console.error('Status update error in Supabase:', error);
    } catch (e) {
      console.warn('Supabase status update failed, saving locally:', e);
    }
  }

  const reports = getLocalReports();
  const updated = reports.map((r) => (r.id === id ? { ...r, status: newStatus } : r));
  saveLocalReports(updated);
  return true;
}

/**
 * Calls PostGIS check_proximity_alerts RPC function
 */
export async function checkProximityAlerts(
  userLng: number,
  userLat: number,
  cachedZones: RiskZone[]
): Promise<ProximityAlert[]> {
  const client = getSupabase();
  if (client) {
    try {
      const { data, error } = await client.rpc('check_proximity_alerts', {
        user_lng: userLng,
        user_lat: userLat,
      });

      if (!error && Array.isArray(data)) {
        return data.map((item: any) => ({
          zone_id: item.zone_id,
          title: item.title,
          district: item.district || 'Unassigned',
          danger_level: item.danger_level,
          distance_meters: Math.round(item.distance_meters || 0),
          radius_meters: item.radius_meters || 500,
        }));
      }
    } catch (e) {
      console.warn('Supabase proximity RPC failed, falling back to client geometry:', e);
    }
  }

  // Fallback to client Haversine math
  return checkProximityAlertsClient(userLng, userLat, cachedZones);
}

/**
 * Calls PostGIS get_visible_outbreaks RPC function
 */
export async function getVisibleOutbreaks(
  bbox: BoundingBox,
  cachedReports: OutbreakReport[]
): Promise<OutbreakReport[]> {
  const client = getSupabase();
  if (client) {
    try {
      const { data, error } = await client.rpc('get_visible_outbreaks', {
        min_lng: bbox.min_lng,
        min_lat: bbox.min_lat,
        max_lng: bbox.max_lng,
        max_lat: bbox.max_lat,
      });

      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map((d: any) => ({
          id: d.id,
          report_type: d.type || d.report_type,
          description: d.description || '',
          status: d.status || 'pending',
          lat: d.lat,
          lng: d.lng,
          created_at: d.created_at || new Date().toISOString(),
        }));
      }
    } catch (e) {
      console.warn('Supabase get_visible_outbreaks failed, using client bbox filter:', e);
    }
  }

  return filterVisibleOutbreaks(cachedReports, bbox);
}

// ---------------- OFFLINE STAGING QUEUE ----------------

export interface QueuedReport {
  lat: number;
  lng: number;
  type: ReportType;
  description: string;
  imageUrl?: string;
  timestamp: number;
}

export function getOfflineQueue(): QueuedReport[] {
  const raw = localStorage.getItem(STORAGE_KEY_OFFLINE_QUEUE);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function queueOfflineReport(item: Omit<QueuedReport, 'timestamp'>) {
  const queue = getOfflineQueue();
  queue.push({ ...item, timestamp: Date.now() });
  localStorage.setItem(STORAGE_KEY_OFFLINE_QUEUE, JSON.stringify(queue));
}

export async function flushOfflineQueue(): Promise<number> {
  const queue = getOfflineQueue();
  if (queue.length === 0) return 0;

  let synced = 0;
  const remaining: QueuedReport[] = [];

  for (const item of queue) {
    const res = await submitIncidentReport(
      item.lat,
      item.lng,
      item.type,
      item.description,
      item.imageUrl,
      false
    );
    if (res.success && !res.queued) {
      synced++;
    } else {
      remaining.push(item);
    }
  }

  localStorage.setItem(STORAGE_KEY_OFFLINE_QUEUE, JSON.stringify(remaining));
  return synced;
}

export function resetToSeedData() {
  localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(INITIAL_OUTBREAK_REPORTS));
  localStorage.setItem(STORAGE_KEY_ZONES, JSON.stringify(INITIAL_RISK_ZONES));
  localStorage.removeItem(STORAGE_KEY_OFFLINE_QUEUE);
}

