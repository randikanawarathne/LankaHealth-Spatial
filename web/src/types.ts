export type ReportStatus = 'pending' | 'investigating' | 'action_taken' | 'resolved';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type ReportType = 'suspected_case' | 'breeding_site';

export interface OutbreakReport {
  id: string;
  created_at: string;
  reporter_id?: string | null;
  report_type: ReportType;
  description: string;
  image_url?: string | null;
  status: ReportStatus;
  lat: number;
  lng: number;
  district?: string;
}

export interface RiskZone {
  id: string;
  created_at?: string;
  title: string;
  district: string;
  level: RiskLevel;
  center_lat: number;
  center_lng: number;
  radius_meters: number;
}

export interface ProximityAlert {
  zone_id: string;
  title: string;
  district: string;
  danger_level: RiskLevel;
  distance_meters: number;
  radius_meters: number;
}

export interface BoundingBox {
  min_lng: number;
  min_lat: number;
  max_lng: number;
  max_lat: number;
}

export interface FilterState {
  reportType: 'all' | ReportType;
  status: 'all' | ReportStatus;
  district: string;
  riskLevel: 'all' | RiskLevel;
  searchQuery: string;
}

