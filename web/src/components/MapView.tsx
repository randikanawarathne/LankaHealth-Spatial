import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { OutbreakReport, RiskZone, BoundingBox, ReportStatus } from '../types';
import { formatTimeAgo } from '../lib/geoUtils';
import { Language, translations } from '../lib/translations';
import { 
  Layers, 
  Compass,
  Activity,
  ShieldAlert
} from 'lucide-react';

interface MapViewProps {
  reports: OutbreakReport[];
  zones: RiskZone[];
  onStatusChange: (id: string, newStatus: ReportStatus) => void;
  onViewportChange?: (bbox: BoundingBox) => void;
  selectedReportId?: string | null;
  onSelectReport?: (report: OutbreakReport | null) => void;
  lang: Language;
  theme: 'dark' | 'light';
  mapProvider?: string;
  mapboxToken?: string;
}

export const MapView: React.FC<MapViewProps> = ({
  reports,
  zones,
  onStatusChange,
  onViewportChange,
  selectedReportId,
  onSelectReport,
  lang,
  theme,
  mapProvider = 'osm',
  mapboxToken = '',
}) => {
  const t = translations[lang];

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);

  const [showZones, setShowZones] = useState(true);
  const [showReports, setShowReports] = useState(true);
  const [activePreset, setActivePreset] = useState<string>('sri-lanka');

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Sri Lanka Center: lat 7.4, lng 80.5, Zoom 8
    const map = L.map(mapContainerRef.current, {
      center: [7.4, 80.5],
      zoom: 8,
      zoomControl: false,
      attributionControl: false,
    });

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

  // Set up 100% Free OpenStreetMap Tiles (NO API key & NO watermark)
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
    }

    let tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    let attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

    if (mapProvider === 'mapbox' && mapboxToken) {
      const style = theme === 'dark' ? 'dark-v11' : 'streets-v12';
      tileUrl = `https://api.mapbox.com/styles/v1/mapbox/${style}/tiles/256/{z}/{x}/{y}@2x?access_token=${mapboxToken}`;
      attribution = '© Mapbox © OpenStreetMap';
    }

    tileLayerRef.current = L.tileLayer(tileUrl, {
      maxZoom: 19,
      subdomains: ['a', 'b', 'c'],
      attribution,
    }).addTo(mapInstanceRef.current);
  }, [theme, mapProvider, mapboxToken]);

  // Update Risk Zones on map
  useEffect(() => {
    if (!zonesLayerRef.current || !mapInstanceRef.current) return;
    zonesLayerRef.current.clearLayers();

    if (!showZones) return;

    zones.forEach((zone) => {
      const colorMap = {
        critical: { stroke: '#ef4444', fill: '#ef4444', fillOpacity: 0.22 },
        high: { stroke: '#f97316', fill: '#f97316', fillOpacity: 0.18 },
        medium: { stroke: '#eab308', fill: '#eab308', fillOpacity: 0.14 },
        low: { stroke: '#3b82f6', fill: '#3b82f6', fillOpacity: 0.10 },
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
        <div style="font-family: inherit; font-size: 13px; line-height: 1.4; padding: 2px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-size: 10px; text-transform: uppercase; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: ${style.stroke}22; color: ${style.stroke};">
              ${zone.level.toUpperCase()}
            </span>
            <span style="font-size: 11px; opacity: 0.8;">${zone.district}</span>
          </div>
          <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px;">
            ${zone.title}
          </div>
          <div style="font-size: 12px; margin-bottom: 4px; opacity: 0.9;">
            ${t.radiusLabel}: <b>${zone.radius_meters}m</b> (${(zone.radius_meters / 1000).toFixed(2)} km)
          </div>
          <div style="font-size: 11px; opacity: 0.6; font-family: monospace;">
            GPS: ${zone.center_lat.toFixed(4)}°N, ${zone.center_lng.toFixed(4)}°E
          </div>
        </div>
      `;

      circle.bindPopup(popupHtml);
      zonesLayerRef.current?.addLayer(circle);
    });
  }, [zones, showZones, theme, lang]);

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
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          ${isPending ? `<div style="
            position: absolute;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            border: 2px solid ${markerColor};
            opacity: 0.8;
            animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
          "></div>` : ''}
          <div style="
            width: 28px;
            height: 28px;
            background: ${markerColor};
            border: 2px solid #ffffff;
            border-radius: 50%;
            box-shadow: 0 4px 10px rgba(0,0,0,0.35);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #ffffff;
            font-size: 14px;
            font-weight: bold;
          ">
            ${isSuspected ? '✚' : '💧'}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        className: 'custom-outbreak-marker',
        html: iconHtml,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16],
      });

      const marker = L.marker([report.lat, report.lng], { icon: customIcon });

      const popupContainer = document.createElement('div');
      popupContainer.style.fontSize = '12px';
      popupContainer.style.lineHeight = '1.4';
      popupContainer.innerHTML = `
        <div style="margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; background: rgba(59, 130, 246, 0.15); color: #2563eb;">
            ${report.status.replace('_', ' ')}
          </span>
          <span style="opacity: 0.7; font-size: 11px;">${formatTimeAgo(report.created_at)}</span>
        </div>
        <div style="font-weight: 700; font-size: 13px; margin-bottom: 4px;">
          ${report.report_type === 'suspected_case' ? `🚨 ${t.suspectedCase}` : `💧 ${t.breedingSite}`}
        </div>
        <p style="font-size: 12px; margin-bottom: 8px; line-height: 1.4; opacity: 0.9;">
          ${report.description}
        </p>
        <div style="display: flex; gap: 6px; border-top: 1px solid rgba(100,116,139,0.2); padding-top: 8px;">
          <button id="btn-investigate" style="flex: 1; padding: 5px 6px; background: rgba(100,116,139,0.15); border: 1px solid rgba(100,116,139,0.3); border-radius: 6px; font-size: 11px; cursor: pointer; font-weight: 600;">
            ${t.investigateBtn}
          </button>
          <button id="btn-action" style="flex: 1; padding: 5px 6px; background: #3b82f6; color: white; border: none; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer;">
            ${t.actionBtn}
          </button>
          <button id="btn-resolve" style="flex: 1; padding: 5px 6px; background: #10b981; color: white; border: none; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer;">
            ${t.resolveBtn}
          </button>
        </div>
      `;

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
  }, [reports, showReports, onStatusChange, onSelectReport, theme, lang]);

  // Center on selected report
  useEffect(() => {
    if (!selectedReportId || !mapInstanceRef.current) return;
    const target = reports.find((r) => r.id === selectedReportId);
    if (target) {
      mapInstanceRef.current.setView([target.lat, target.lng], 15, { animate: true });
    }
  }, [selectedReportId, reports]);

  const jumpToLocation = (name: string, lat: number, lng: number, zoom: number) => {
    if (!mapInstanceRef.current) return;
    setActivePreset(name);
    mapInstanceRef.current.setView([lat, lng], zoom, { animate: true });
  };

  return (
    <div className="relative w-full h-[520px] lg:h-[580px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl bg-slate-100 dark:bg-slate-950 transition-colors duration-200">
      
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Top Left: Layer Toggles & District Quick Jumps */}
      <div className="absolute top-3 left-3 z-[1000] flex flex-col gap-2">
        
        {/* Layer Controls Pill */}
        <div className="flex items-center gap-1.5 p-1.5 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg text-xs">
          <button
            onClick={() => setShowReports(!showReports)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
              showReports 
                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30' 
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{t.incidentsLayer} ({reports.length})</span>
          </button>

          <button
            onClick={() => setShowZones(!showZones)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
              showZones 
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30' 
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{t.geofenceBuffersLayer} ({zones.length})</span>
          </button>
        </div>

        {/* Hotspot District Quick Navigation Buttons */}
        <div className="flex flex-wrap items-center gap-1 p-1.5 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg text-xs max-w-sm sm:max-w-none">
          <span className="px-1.5 py-0.5 text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> {t.focusDistrict}
          </span>
          <button
            onClick={() => jumpToLocation('sri-lanka', 7.4, 80.5, 8)}
            className={`px-2 py-1 rounded-lg font-medium transition-colors ${
              activePreset === 'sri-lanka' 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.sriLankaAll}
          </button>
          <button
            onClick={() => jumpToLocation('colombo', 6.9147, 79.8778, 13)}
            className={`px-2 py-1 rounded-lg font-medium transition-colors ${
              activePreset === 'colombo' 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.colomboBorella}
          </button>
          <button
            onClick={() => jumpToLocation('negombo', 7.2008, 79.8737, 13)}
            className={`px-2 py-1 rounded-lg font-medium transition-colors ${
              activePreset === 'negombo' 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.negombo}
          </button>
          <button
            onClick={() => jumpToLocation('kandy', 7.2906, 80.6337, 13)}
            className={`px-2 py-1 rounded-lg font-medium transition-colors ${
              activePreset === 'kandy' 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.kandy}
          </button>
          <button
            onClick={() => jumpToLocation('galle', 6.0654, 80.2291, 13)}
            className={`px-2 py-1 rounded-lg font-medium transition-colors ${
              activePreset === 'galle' 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.galle}
          </button>
        </div>

      </div>

      {/* Top Right: Clear Symbology Legend */}
      <div className="absolute top-3 right-3 z-[1000] bg-white/95 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs shadow-lg hidden sm:block">
        <div className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{t.gisSymbology}</span>
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-[9px] text-white font-bold">✚</span>
            <span className="text-slate-700 dark:text-slate-300 font-medium">{t.suspectedCase}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center text-[9px] text-white">💧</span>
            <span className="text-slate-700 dark:text-slate-300 font-medium">{t.breedingSite}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-[9px] text-white">✓</span>
            <span className="text-slate-700 dark:text-slate-300 font-medium">{t.resolvedVector}</span>
          </div>
          <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 mt-1.5 flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-rose-500 bg-rose-500/20"></span>
            <span className="text-slate-600 dark:text-slate-400">{t.criticalBuffer}</span>
          </div>
        </div>
      </div>

    </div>
  );
};
