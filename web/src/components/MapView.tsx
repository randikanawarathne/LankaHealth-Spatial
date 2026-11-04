import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { OutbreakReport, RiskZone, BoundingBox, ReportStatus } from '../types';
import { formatTimeAgo } from '../lib/geoUtils';
import { 
  Layers, 
  MapPin, 
  ZoomIn, 
  ShieldAlert, 
  Activity, 
  Eye, 
  Compass,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface MapViewProps {
  reports: OutbreakReport[];
  zones: RiskZone[];
  onStatusChange: (id: string, newStatus: ReportStatus) => void;
  onViewportChange?: (bbox: BoundingBox) => void;
  selectedReportId?: string | null;
  onSelectReport?: (report: OutbreakReport | null) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  reports,
  zones,
  onStatusChange,
  onViewportChange,
  selectedReportId,
  onSelectReport,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);

  const [showZones, setShowZones] = useState(true);
  const [showReports, setShowReports] = useState(true);
  const [activePreset, setActivePreset] = useState<string>('sri-lanka');
  const [currentBBox, setCurrentBBox] = useState<BoundingBox | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Sri Lanka Center: lat 7.8731, lng 80.7718
    const map = L.map(mapContainerRef.current, {
      center: [7.35, 80.4],
      zoom: 8,
      zoomControl: false,
      attributionControl: false,
    });

    // Dark Matter tile layer for high-tech GIS look
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    // Zoom control in bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    zonesLayerRef.current = L.layerGroup().addTo(map);

    const updateBBox = () => {
      const bounds = map.getBounds();
      const bbox: BoundingBox = {
        min_lng: Number(bounds.getWest().toFixed(5)),
        min_lat: Number(bounds.getSouth().toFixed(5)),
        max_lng: Number(bounds.getEast().toFixed(5)),
        max_lat: Number(bounds.getNorth().toFixed(5)),
      };
      setCurrentBBox(bbox);
      if (onViewportChange) {
        onViewportChange(bbox);
      }
    };

    map.on('moveend', updateBBox);
    updateBBox();

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Risk Zones on map
  useEffect(() => {
    if (!zonesLayerRef.current || !mapInstanceRef.current) return;
    zonesLayerRef.current.clearLayers();

    if (!showZones) return;

    zones.forEach((zone) => {
      const colorMap = {
        critical: { stroke: '#f43f5e', fill: '#f43f5e', fillOpacity: 0.22 },
        high: { stroke: '#fb923c', fill: '#fb923c', fillOpacity: 0.18 },
        medium: { stroke: '#facc15', fill: '#facc15', fillOpacity: 0.14 },
        low: { stroke: '#38bdf8', fill: '#38bdf8', fillOpacity: 0.10 },
      };

      const style = colorMap[zone.level] || colorMap.medium;

      const circle = L.circle([zone.center_lat, zone.center_lng], {
        radius: zone.radius_meters,
        color: style.stroke,
        weight: 2,
        dashArray: zone.level === 'critical' ? '4, 4' : undefined,
        fillColor: style.fill,
        fillOpacity: style.fillOpacity,
      });

      const popupHtml = `
        <div style="font-family: inherit; font-size: 13px; line-height: 1.4;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-size: 10px; text-transform: uppercase; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: ${style.stroke}22; color: ${style.stroke};">
              ${zone.level.toUpperCase()} RISK GEOFENCE
            </span>
            <span style="font-size: 11px; color: #94a3b8;">${zone.district}</span>
          </div>
          <div style="font-weight: 700; color: #f8fafc; font-size: 14px; margin-bottom: 4px;">
            ${zone.title}
          </div>
          <div style="color: #94a3b8; font-size: 11px; margin-bottom: 8px;">
            Radius: <b style="color: #f1f5f9;">${zone.radius_meters}m</b> (${(zone.radius_meters / 1000).toFixed(2)} km)
          </div>
          <div style="font-size: 10px; color: #64748b; font-family: monospace;">
            Center: ${zone.center_lat.toFixed(4)}°N, ${zone.center_lng.toFixed(4)}°E
          </div>
        </div>
      `;

      circle.bindPopup(popupHtml);
      zonesLayerRef.current?.addLayer(circle);
    });
  }, [zones, showZones]);

  // Update Outbreak Reports on map
  useEffect(() => {
    if (!markersLayerRef.current || !mapInstanceRef.current) return;
    markersLayerRef.current.clearLayers();

    if (!showReports) return;

    reports.forEach((report) => {
      const isSuspected = report.report_type === 'suspected_case';
      const isPending = report.status === 'pending';
      const isResolved = report.status === 'resolved';

      const markerColor = isResolved 
        ? '#10b981' 
        : isSuspected 
          ? '#ef4444' 
          : '#f59e0b';

      const iconHtml = `
        <div style="
          position: relative;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          ${isPending ? `<div style="
            position: absolute;
            width: 38px;
            height: 38px;
            border-radius: 50%;
            border: 2px solid ${markerColor};
            opacity: 0.7;
            animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
          "></div>` : ''}
          <div style="
            width: 26px;
            height: 26px;
            background: ${markerColor};
            border: 2px solid #0f172a;
            border-radius: 50%;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #ffffff;
            font-size: 13px;
            font-weight: bold;
          ">
            ${isSuspected ? '✚' : '🦟'}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        className: 'custom-outbreak-marker',
        html: iconHtml,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -15],
      });

      const marker = L.marker([report.lat, report.lng], { icon: customIcon });

      const statusBadgeColors = {
        pending: 'background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.4);',
        investigating: 'background: rgba(59, 130, 246, 0.2); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.4);',
        action_taken: 'background: rgba(168, 85, 247, 0.2); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.4);',
        resolved: 'background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4);',
      };

      const popupContainer = document.createElement('div');
      popupContainer.style.fontSize = '12px';
      popupContainer.style.lineHeight = '1.4';
      popupContainer.innerHTML = `
        <div style="margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; ${statusBadgeColors[report.status]}">
            ${report.status.replace('_', ' ')}
          </span>
          <span style="color: #94a3b8; font-size: 11px;">${formatTimeAgo(report.created_at)}</span>
        </div>
        <div style="font-weight: 700; color: #f8fafc; font-size: 13px; margin-bottom: 4px;">
          ${report.report_type === 'suspected_case' ? '🚨 Suspected Clinical Case' : '💧 Vector Breeding Site'}
        </div>
        <p style="color: #cbd5e1; font-size: 12px; margin-bottom: 8px; line-height: 1.4;">
          ${report.description}
        </p>
        <div style="font-size: 10px; color: #64748b; font-family: monospace; margin-bottom: 8px;">
          GPS: ${report.lat.toFixed(5)}°N, ${report.lng.toFixed(5)}°E
        </div>
        <div id="action-buttons-wrap" style="display: flex; gap: 4px; border-top: 1px solid #334155; padding-top: 8px;">
          <button id="btn-investigate" style="flex: 1; padding: 4px 6px; background: #1e293b; color: #94a3b8; border: 1px solid #475569; border-radius: 4px; font-size: 10px; cursor: pointer;">
            Investigate
          </button>
          <button id="btn-action" style="flex: 1; padding: 4px 6px; background: #3b82f6; color: white; border: none; border-radius: 4px; font-size: 10px; font-weight: 600; cursor: pointer;">
            Action
          </button>
          <button id="btn-resolve" style="flex: 1; padding: 4px 6px; background: #10b981; color: white; border: none; border-radius: 4px; font-size: 10px; font-weight: 600; cursor: pointer;">
            Resolve
          </button>
        </div>
      `;

      // Wire interactive buttons inside the Leaflet popup
      popupContainer.querySelector('#btn-investigate')?.addEventListener('click', () => {
        onStatusChange(report.id, 'investigating');
        marker.closePopup();
      });
      popupContainer.querySelector('#btn-action')?.addEventListener('click', () => {
        onStatusChange(report.id, 'action_taken');
        marker.closePopup();
      });
      popupContainer.querySelector('#btn-resolve')?.addEventListener('click', () => {
        onStatusChange(report.id, 'resolved');
        marker.closePopup();
      });

      marker.bindPopup(popupContainer);

      marker.on('click', () => {
        if (onSelectReport) onSelectReport(report);
      });

      markersLayerRef.current?.addLayer(marker);
    });
  }, [reports, showReports, onStatusChange, onSelectReport]);

  // Center on selected report
  useEffect(() => {
    if (!selectedReportId || !mapInstanceRef.current) return;
    const target = reports.find((r) => r.id === selectedReportId);
    if (target) {
      mapInstanceRef.current.setView([target.lat, target.lng], 15, { animate: true });
    }
  }, [selectedReportId, reports]);

  // Quick preset jump
  const jumpToLocation = (name: string, lat: number, lng: number, zoom: number) => {
    if (!mapInstanceRef.current) return;
    setActivePreset(name);
    mapInstanceRef.current.setView([lat, lng], zoom, { animate: true });
  };

  return (
    <div className="relative w-full h-[540px] lg:h-[620px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950">
      
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Top Left: Layer Toggles & District Quick Jumps */}
      <div className="absolute top-3 left-3 z-[1000] flex flex-col gap-2">
        
        {/* Layer Controls Pill */}
        <div className="flex items-center gap-1.5 p-1.5 bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-800 shadow-xl text-xs">
          <button
            onClick={() => setShowReports(!showReports)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
              showReports 
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Incidents ({reports.length})</span>
          </button>

          <button
            onClick={() => setShowZones(!showZones)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
              showZones 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Geofence Buffers ({zones.length})</span>
          </button>
        </div>

        {/* Hotspot District Presets */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-800 shadow-lg text-[11px] max-w-sm sm:max-w-none">
          <span className="px-2 py-0.5 text-slate-400 font-semibold flex items-center gap-1">
            <Compass className="w-3 h-3 text-emerald-400" /> Focus:
          </span>
          <button
            onClick={() => jumpToLocation('sri-lanka', 7.35, 80.4, 8)}
            className={`px-2 py-0.5 rounded-lg transition-colors ${
              activePreset === 'sri-lanka' ? 'bg-slate-700 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sri Lanka (All)
          </button>
          <button
            onClick={() => jumpToLocation('colombo', 6.9147, 79.8778, 13)}
            className={`px-2 py-0.5 rounded-lg transition-colors ${
              activePreset === 'colombo' ? 'bg-slate-700 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Colombo Borella
          </button>
          <button
            onClick={() => jumpToLocation('negombo', 7.2008, 79.8737, 13)}
            className={`px-2 py-0.5 rounded-lg transition-colors ${
              activePreset === 'negombo' ? 'bg-slate-700 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Negombo
          </button>
          <button
            onClick={() => jumpToLocation('kandy', 7.2906, 80.6337, 13)}
            className={`px-2 py-0.5 rounded-lg transition-colors ${
              activePreset === 'kandy' ? 'bg-slate-700 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Kandy
          </button>
          <button
            onClick={() => jumpToLocation('galle', 6.0654, 80.2291, 13)}
            className={`px-2 py-0.5 rounded-lg transition-colors ${
              activePreset === 'galle' ? 'bg-slate-700 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Galle
          </button>
        </div>

      </div>

      {/* Bottom Left: Live PostGIS Bounding Box Telemetry */}
      {currentBBox && (
        <div className="absolute bottom-3 left-3 z-[1000] hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-800 text-[10px] text-slate-400 font-mono shadow-xl">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>ST_MakeEnvelope: [{currentBBox.min_lng}, {currentBBox.min_lat}] to [{currentBBox.max_lng}, {currentBBox.max_lat}]</span>
        </div>
      )}

      {/* Top Right: Legend */}
      <div className="absolute top-3 right-3 z-[1000] bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-800 text-xs shadow-xl hidden sm:block">
        <div className="font-semibold text-slate-200 mb-2 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
          <span>GIS Symbology</span>
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-red-500 flex items-center justify-center text-[8px] text-white font-bold">✚</span>
            <span className="text-slate-300">Suspected Clinical Case</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-amber-500 flex items-center justify-center text-[8px] text-white">💧</span>
            <span className="text-slate-300">Vector Breeding Stagnation</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 flex items-center justify-center text-[8px] text-white">✓</span>
            <span className="text-slate-300">Resolved / Treated Vector</span>
          </div>
          <div className="pt-1.5 border-t border-slate-800 mt-1.5 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full border border-rose-500 bg-rose-500/20"></span>
            <span className="text-slate-400">Critical Geofence Buffer</span>
          </div>
        </div>
      </div>

    </div>
  );
};
