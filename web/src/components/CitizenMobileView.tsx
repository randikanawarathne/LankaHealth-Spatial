import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Send, 
  Wifi, 
  WifiOff, 
  CheckCircle2, 
  ShieldAlert, 
  Navigation,
  HeartPulse,
  Droplets,
  AlertCircle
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
  const [gpsStatus, setGpsStatus] = useState<'simulated' | 'hardware'>('simulated');
  const [networkOnline, setNetworkOnline] = useState<boolean>(true);
  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(0);

  // Form State
  const [reportType, setReportType] = useState<ReportType>('breeding_site');
  const [description, setDescription] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  // Proximity alerts state
  const [activeAlerts, setActiveAlerts] = useState<ProximityAlert[]>([]);

  useEffect(() => {
    setOfflineQueueCount(getOfflineQueue().length);
  }, []);

  // Background Proximity Scan
  useEffect(() => {
    const performScan = async () => {
      try {
        const alerts = await checkProximityAlerts(deviceCoords.lng, deviceCoords.lat, zones);
        setActiveAlerts(alerts);
      } catch (err) {
        console.error('Proximity scan failed:', err);
      }
    };

    performScan();
    const interval = setInterval(performScan, 6000);
    return () => clearInterval(interval);
  }, [deviceCoords, zones]);

  // Request actual hardware GPS
  const acquireHardwareGps = () => {
    if (!('geolocation' in navigator)) {
      alert('Geolocation hardware is not available on this device/browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDeviceCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
        });
        setGpsStatus('hardware');
      },
      () => {
        alert(lang === 'en' ? 'Could not retrieve hardware GPS' : 'GPS ලබාගැනීමට නොහැකි විය');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const setLocation = (lat: number, lng: number) => {
    setDeviceCoords({ lat, lng });
    setGpsStatus('simulated');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      alert(lang === 'en' ? 'Please enter a short description' : 'කරුණාකර කෙටි සටහනක් ඇතුළත් කරන්න');
      return;
    }

    setSubmitting(true);
    const result = await submitIncidentReport(
      deviceCoords.lat,
      deviceCoords.lng,
      reportType,
      description,
      undefined,
      !networkOnline
    );
    setSubmitting(false);

    if (result.success) {
      if (result.queued) {
        setSubmitSuccess(t.mobileOfflineActive);
        setOfflineQueueCount(getOfflineQueue().length);
      } else {
        setSubmitSuccess(t.reportSuccess);
        setDescription('');
        onReportSubmitted();
      }
      setTimeout(() => setSubmitSuccess(null), 4000);
    }
  };

  const handleToggleSignal = async () => {
    const nextState = !networkOnline;
    setNetworkOnline(nextState);

    if (nextState) {
      const synced = await flushOfflineQueue();
      if (synced > 0) {
        alert(lang === 'en' 
          ? `Signal restored: ${synced} offline reports submitted!` 
          : `සංඥා ලැබුණි: නොබැඳි වාර්තා ${synced}ක් සාර්ථකව යවන ලදී!`
        );
        onReportSubmitted();
      }
      setOfflineQueueCount(getOfflineQueue().length);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-5xl mx-auto py-4">
      
      {/* Left: Interactive Phone Screen */}
      <div className="lg:col-span-5 flex justify-center">
        
        {/* Sleek Device Mockup */}
        <div className="w-full max-w-[360px] bg-slate-900 border-4 border-slate-700 dark:border-slate-800 rounded-[2.5rem] shadow-2xl overflow-hidden p-3 relative">
          
          {/* Speaker notch */}
          <div className="w-24 h-4 bg-slate-800 rounded-b-xl mx-auto mb-2"></div>

          {/* Phone Screen */}
          <div className="bg-slate-950 rounded-[2rem] border border-slate-800 p-4 min-h-[580px] flex flex-col justify-between text-slate-100">
            
            <div>
              {/* Phone Status Bar */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3 pb-2 border-b border-slate-800">
                <span className="font-bold text-white">{t.brandTitle} Citizen</span>
                <div className="flex items-center gap-2 font-mono">
                  {networkOnline ? (
                    <span className="text-emerald-400 flex items-center gap-0.5">
                      <Wifi className="w-3 h-3" /> 4G
                    </span>
                  ) : (
                    <span className="text-rose-400 flex items-center gap-0.5 animate-pulse font-bold">
                      <WifiOff className="w-3 h-3" /> Offline
                    </span>
                  )}
                  <span>100%</span>
                </div>
              </div>

              {/* Proximity Danger or Safe Alert */}
              {activeAlerts.length > 0 ? (
                <div className="mb-3 p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-200 animate-pulse">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                        {t.mobileAlert}
                      </div>
                      <div className="text-xs font-bold text-white mt-0.5">
                        {activeAlerts[0].title}
                      </div>
                      <div className="text-[10px] text-rose-300/80 mt-1 font-mono">
                        {t.mobileAlertDist}: {activeAlerts[0].distance_meters}m
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-3 p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span className="text-[11px] font-medium">{t.mobileSafe}</span>
                </div>
              )}

              {/* Form inside phone */}
              <form onSubmit={handleSubmit} className="space-y-3">
                
                {/* 2 Big Choice Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setReportType('breeding_site')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      reportType === 'breeding_site'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200 ring-2 ring-amber-500/30'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Droplets className="w-4 h-4 text-amber-400 mb-1" />
                    <div className="text-xs font-bold">{t.optSite}</div>
                    <div className="text-[10px] text-slate-400">{t.optSiteSub}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportType('suspected_case')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      reportType === 'suspected_case'
                        ? 'bg-rose-500/20 border-rose-500 text-rose-200 ring-2 ring-rose-500/30'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <HeartPulse className="w-4 h-4 text-rose-400 mb-1" />
                    <div className="text-xs font-bold">{t.optCase}</div>
                    <div className="text-[10px] text-slate-400">{t.optCaseSub}</div>
                  </button>
                </div>

                {/* Location Bar */}
                <div className="bg-slate-900 rounded-xl p-2.5 border border-slate-800 text-[11px] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-mono text-slate-200">
                      {deviceCoords.lat.toFixed(3)}°N, {deviceCoords.lng.toFixed(3)}°E
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    {gpsStatus === 'hardware' ? 'GPS' : 'Simulated'}
                  </span>
                </div>

                {/* Note */}
                <textarea
                  rows={3}
                  required
                  placeholder={t.fieldNotePlaceholder}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                />

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? t.btnSubmitting : t.btnSubmitReport}</span>
                </button>
              </form>

              {submitSuccess && (
                <div className="mt-2 p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-bounce">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span className="text-[11px] font-medium">{submitSuccess}</span>
                </div>
              )}
            </div>

            {/* Offline cache notice */}
            <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
              <span>{lang === 'en' ? 'Offline Cache' : 'නොබැඳි මතකය'}</span>
              <span className="font-semibold text-emerald-400">
                {offlineQueueCount > 0 ? `${offlineQueueCount} Staged` : 'Synced'}
              </span>
            </div>

          </div>
        </div>

      </div>

      {/* Right: Explanation & Testing Tools */}
      <div className="lg:col-span-7 space-y-4">
        
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <Smartphone className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.mobileTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.mobileSubtitle}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
            {lang === 'en' 
              ? 'Citizens can easily flag mosquito breeding sites or report suspected dengue cases from any mobile phone. The system automatically tags GPS coordinates and alerts users if they enter an active dengue hotspot.'
              : 'ඕනෑම පුරවැසියෙකුට තම ජංගම දුරකථනයෙන් මදුරුවන් බෝවන ස්ථාන හෝ ඩෙංගු රෝගීන් තත්පර 30ක් ඇතුළත වාර්තා කළ හැක. ඔබ ඩෙංගු අවදානම් ප්‍රදේශයකට ගමන් කළහොත් දුරකථනය ක්ෂණික අනතුරු ඇඟවීමක් නිකුත් කරයි.'}
          </p>

          {/* Test Buttons */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {t.mobileSimulateLoc}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setLocation(6.9147, 79.8778)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors"
              >
                🔴 {t.mobileSimulateHotspot}
              </button>
              
              <button
                onClick={() => setLocation(6.9497, 80.7891)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                🟢 {t.mobileSimulateSafe}
              </button>

              <button
                onClick={acquireHardwareGps}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors"
              >
                📍 {lang === 'en' ? 'Use Device GPS' : 'සත්‍ය GPS ලබාගන්න'}
              </button>
            </div>

            {/* Offline toggle */}
            <div className="pt-2">
              <button
                onClick={handleToggleSignal}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  networkOnline
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-300'
                }`}
              >
                {networkOnline ? <Wifi className="w-4 h-4 text-emerald-600" /> : <WifiOff className="w-4 h-4 text-rose-500" />}
                <span>
                  {networkOnline 
                    ? (lang === 'en' ? 'Simulate Signal Drop (Test Offline)' : 'දුරකථන සිග්නල් විසන්ධි කර බලන්න') 
                    : (lang === 'en' ? 'Restore Signal (Auto-Sync)' : 'නැවත සිග්නල් ලබාදෙන්න (Auto-Sync)')}
                </span>
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
