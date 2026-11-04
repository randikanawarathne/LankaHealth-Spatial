import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Camera, 
  Send, 
  Wifi, 
  WifiOff, 
  CheckCircle2, 
  ShieldAlert, 
  Navigation, 
  Layers 
} from 'lucide-react';
import { RiskZone, ReportType, ProximityAlert } from '../types';
import { Language, translations } from '../lib/translations';
import { 
  submitIncidentReport, 
  checkProximityAlerts, 
  getOfflineQueue, 
  flushOfflineQueue 
} from '../lib/supabase';

interface CitizenMobileViewProps {
  zones: RiskZone[];
  onReportSubmitted: () => void;
  lang: Language;
}

export const CitizenMobileView: React.FC<CitizenMobileViewProps> = ({
  zones,
  onReportSubmitted,
  lang,
}) => {
  const t = translations[lang];

  // Mobile device GPS state (defaults to Colombo Borella hotspot)
  const [deviceCoords, setDeviceCoords] = useState<{ lat: number; lng: number }>({
    lat: 6.9147,
    lng: 79.8778,
  });
  const [gpsStatus, setGpsStatus] = useState<'simulated' | 'hardware' | 'acquiring'>('simulated');
  const [networkOnline, setNetworkOnline] = useState<boolean>(true);
  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(0);

  // Form State
  const [reportType, setReportType] = useState<ReportType>('breeding_site');
  const [description, setDescription] = useState<string>('');
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  // Proximity alerts state
  const [activeAlerts, setActiveAlerts] = useState<ProximityAlert[]>([]);
  const [isTrackingActive, setIsTrackingActive] = useState<boolean>(true);
  const [lastCheckTime, setLastCheckTime] = useState<string>('Just now');

  useEffect(() => {
    setOfflineQueueCount(getOfflineQueue().length);
  }, []);

  // Background Geo-Tracking Thread (Periodic proximity checks)
  useEffect(() => {
    if (!isTrackingActive) return;

    const performProximityScan = async () => {
      try {
        const alerts = await checkProximityAlerts(deviceCoords.lng, deviceCoords.lat, zones);
        setActiveAlerts(alerts);
        setLastCheckTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      } catch (err) {
        console.error('Proximity scan failed:', err);
      }
    };

    performProximityScan();
    const interval = setInterval(performProximityScan, 6000);
    return () => clearInterval(interval);
  }, [deviceCoords, zones, isTrackingActive]);

  // Request actual hardware GPS
  const acquireHardwareGps = () => {
    if (!('geolocation' in navigator)) {
      alert('Geolocation hardware is not available on this device/browser.');
      return;
    }

    setGpsStatus('acquiring');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDeviceCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setGpsStatus('hardware');
      },
      (err) => {
        console.warn('GPS acquisition error:', err.message);
        alert(`Hardware GPS error: ${err.message}. Retaining simulated location.`);
        setGpsStatus('simulated');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const setHotspotLocation = (title: string, lat: number, lng: number) => {
    setDeviceCoords({ lat, lng });
    setGpsStatus('simulated');
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      alert(lang === 'en' ? 'Please enter a short incident description.' : 'කරුණාකර කෙටි විස්තරයක් ඇතුළත් කරන්න.');
      return;
    }

    setSubmitting(true);
    setSubmitSuccess(null);

    const result = await submitIncidentReport(
      deviceCoords.lat,
      deviceCoords.lng,
      reportType,
      description,
      selectedPhoto || undefined,
      !networkOnline
    );

    setSubmitting(false);

    if (result.success) {
      if (result.queued) {
        setSubmitSuccess(t.reportSuccessOffline);
        setOfflineQueueCount(getOfflineQueue().length);
      } else {
        setSubmitSuccess(t.reportSuccessOnline);
        setDescription('');
        setSelectedPhoto(null);
        onReportSubmitted();
      }
      setTimeout(() => setSubmitSuccess(null), 5000);
    } else {
      alert(`Submission failed: ${result.error}`);
    }
  };

  const handleToggleNetwork = async () => {
    const nextState = !networkOnline;
    setNetworkOnline(nextState);

    if (nextState) {
      const synced = await flushOfflineQueue();
      if (synced > 0) {
        alert(lang === 'en' 
          ? `Cellular signal restored: Successfully transmitted ${synced} locally cached reports!` 
          : `සංඥා යථා තත්ත්වයට පත් විය: සුරැකි වාර්තා ${synced}ක් සාර්ථකව යවන ලදී!`
        );
        onReportSubmitted();
      }
      setOfflineQueueCount(getOfflineQueue().length);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-w-6xl mx-auto py-2">
      
      {/* Left Column: Mobile App Simulation Canvas */}
      <div className="lg:col-span-5 flex justify-center">
        
        {/* Realistic Mobile Device Frame */}
        <div className="w-full max-w-[380px] bg-slate-900 border-4 border-slate-700 dark:border-slate-800 rounded-[2.5rem] shadow-2xl overflow-hidden p-3 relative ring-1 ring-slate-600/30">
          
          {/* Speaker notch */}
          <div className="w-28 h-4 bg-slate-800 rounded-b-xl mx-auto mb-2 flex items-center justify-center">
            <div className="w-10 h-1 bg-slate-700 rounded-full"></div>
          </div>

          {/* Internal Mobile Screen */}
          <div className="bg-slate-950 rounded-[2rem] border border-slate-800 p-4 min-h-[640px] flex flex-col justify-between text-slate-100">
            
            {/* Mobile Top Bar */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3 pb-2 border-b border-slate-800/60">
                <span className="font-semibold text-white">{t.mobileHeader}</span>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    {networkOnline ? (
                      <span className="text-emerald-400 flex items-center gap-0.5">
                        <Wifi className="w-3 h-3" /> 4G LTE
                      </span>
                    ) : (
                      <span className="text-rose-400 flex items-center gap-0.5 font-bold animate-pulse">
                        <WifiOff className="w-3 h-3" /> Offline
                      </span>
                    )}
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="font-mono text-slate-300">100%</span>
                </div>
              </div>

              {/* Proximity Alert Banner */}
              {activeAlerts.length > 0 ? (
                <div className="mb-3 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 animate-pulse">
                  <div className="flex items-start gap-2">
                    <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-rose-200 uppercase tracking-wide flex items-center gap-1.5">
                        <span>{t.dangerZoneAlert}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500 text-white font-bold">
                          {activeAlerts[0].danger_level}
                        </span>
                      </div>
                      <p className="text-[11px] text-rose-200 mt-1 font-semibold leading-tight">
                        {activeAlerts[0].title}
                      </p>
                      <p className="text-[10px] text-rose-300/80 mt-1 font-mono">
                        {lang === 'en' ? 'Distance to centroid' : 'කේන්ද්‍රයට දුර'}: {activeAlerts[0].distance_meters}m (Inside {activeAlerts[0].radius_meters}m)
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="text-[11px] font-medium">{t.safeZoneMsg}</span>
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono">{lastCheckTime}</span>
                </div>
              )}

              {/* GPS Coordinates Bar */}
              <div className="bg-slate-900/90 rounded-xl p-2.5 border border-slate-800 text-[11px] mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase font-bold">{t.geoLocationPoint}</span>
                    <span className="font-mono text-slate-200 font-semibold">
                      {deviceCoords.lat.toFixed(4)}°N, {deviceCoords.lng.toFixed(4)}°E
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${
                  gpsStatus === 'hardware' 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {gpsStatus === 'hardware' ? t.hardwareGps : t.simulatedGps}
                </span>
              </div>

              {/* Single-Tap Incident Form */}
              <form onSubmit={handleSubmitReport} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    {t.selectIncidentNature}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setReportType('breeding_site')}
                      className={`p-2 rounded-xl text-left border transition-all ${
                        reportType === 'breeding_site'
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-base mb-0.5">💧</div>
                      <div className="text-xs font-bold">{t.breedingSite}</div>
                      <div className="text-[10px] text-slate-400">{t.breedingSiteDesc}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReportType('suspected_case')}
                      className={`p-2 rounded-xl text-left border transition-all ${
                        reportType === 'suspected_case'
                          ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-sm'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-base mb-0.5">🚨</div>
                      <div className="text-xs font-bold">{t.suspectedCase}</div>
                      <div className="text-[10px] text-slate-400">{t.suspectedCaseDesc}</div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    {t.observationNotes}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={t.observationPlaceholder}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Photo Attachment */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-slate-300">
                      {t.geoTaggedImagery}
                    </label>
                    {selectedPhoto && (
                      <button
                        type="button"
                        onClick={() => setSelectedPhoto(null)}
                        className="text-[10px] text-rose-400 underline"
                      >
                        {t.removePhoto}
                      </button>
                    )}
                  </div>

                  {selectedPhoto ? (
                    <div className="relative rounded-xl overflow-hidden border border-slate-700 h-24">
                      <img src={selectedPhoto} alt="Staging Vector" className="w-full h-full object-cover" />
                      <div className="absolute bottom-1 right-1 bg-black/70 px-1.5 py-0.5 rounded text-[9px] font-mono text-emerald-400">
                        Geo-tagged • {deviceCoords.lat.toFixed(3)}, {deviceCoords.lng.toFixed(3)}
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedPhoto('https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=500&auto=format&fit=crop&q=60')}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs text-slate-300 transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{t.attachPhoto}</span>
                    </button>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-950 flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? t.transmittingBtn : t.transmitBtn}</span>
                </button>
              </form>

              {submitSuccess && (
                <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] flex items-center gap-2 animate-bounce">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{submitSuccess}</span>
                </div>
              )}
            </div>

            {/* Offline Cache Queue Status */}
            <div className="pt-3 border-t border-slate-800/80 text-[10px] text-slate-500 flex items-center justify-between">
              <span>{t.localStagingMemory}</span>
              <span className="font-semibold text-slate-400">
                {offlineQueueCount > 0 ? (
                  <span className="text-amber-400">{t.stagedReports(offlineQueueCount)}</span>
                ) : (
                  <span className="text-emerald-400">{t.queueSynced}</span>
                )}
              </span>
            </div>

          </div>
        </div>

      </div>

      {/* Right Column: Mobile Field Controls & Testing Deck */}
      <div className="lg:col-span-7 space-y-4">
        
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xl transition-colors duration-200">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
            <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{t.emulationConsoleTitle}</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
            {t.emulationConsoleDesc}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            
            {/* GPS Hardware Button */}
            <button
              onClick={acquireHardwareGps}
              className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-left transition-colors"
            >
              <Navigation className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">{t.acquirePhysicalGps}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">{t.browserGpsDesc}</div>
              </div>
            </button>

            {/* Toggle Network Signal Button */}
            <button
              onClick={handleToggleNetwork}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                networkOnline
                  ? 'bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-200'
              }`}
            >
              {networkOnline ? (
                <Wifi className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <WifiOff className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <div>
                <div className="text-xs font-semibold">
                  {networkOnline ? t.simulateSignalDrop : t.restoreCellular}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {networkOnline ? t.testOfflineQueue : t.triggerAutoSync}
                </div>
              </div>
            </button>

          </div>

          {/* Quick Coordinate Hotspot Jumpers */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
              {t.teleportTitle}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setHotspotLocation('Colombo Borella', 6.9147, 79.8778)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-rose-300 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium"
              >
                🔴 {t.colomboBorella} (950m Geofence)
              </button>
              <button
                onClick={() => setHotspotLocation('Negombo Lagoon', 7.2008, 79.8737)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-rose-300 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium"
              >
                🔴 {t.negombo} (1200m Geofence)
              </button>
              <button
                onClick={() => setHotspotLocation('Safe Zone (Nuwara Eliya)', 6.9497, 80.7891)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium"
              >
                🟢 {t.safeZoneTeleport}
              </button>
            </div>
          </div>
        </div>

        {/* Technical Architecture Notes */}
        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 text-xs text-slate-600 dark:text-slate-400 space-y-3 transition-colors duration-200">
          <h4 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Mobile Client Architecture Details</span>
          </h4>
          <ul className="space-y-2 list-disc list-inside">
            <li>
              <strong className="text-slate-800 dark:text-slate-300">WKT Point Serialization:</strong> Coordinates are transmitted as <code className="text-emerald-600 dark:text-emerald-400 font-mono">POINT(lng lat)</code> matching the PostGIS <code className="text-emerald-600 dark:text-emerald-400 font-mono">geography(Point, 4326)</code> schema.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-300">Background Worker:</strong> In native Flutter/React Native builds, a background foreground service calls <code className="text-emerald-600 dark:text-emerald-400 font-mono">check_proximity_alerts</code> with an exponential backoff geofence radius.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-300">Offline Fallback:</strong> If cellular reception drops in rural areas, reports are saved to IndexedDB and flushed automatically on <code className="text-emerald-600 dark:text-emerald-400 font-mono">window.ononline</code>.
            </li>
          </ul>
        </div>

      </div>

    </div>
  );
};
