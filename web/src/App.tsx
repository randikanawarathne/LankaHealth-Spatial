import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { MetricsCards } from './components/MetricsCards';
import { MapView } from './components/MapView';
import { IncidentTable } from './components/IncidentTable';
import { CitizenMobileView } from './components/CitizenMobileView';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { 
  fetchOutbreakReports, 
  fetchRiskZones, 
  updateReportStatus, 
  getSupabase,
  getStoredMapConfig,
  MapConfig
} from './lib/supabase';
import { Language, translations } from './lib/translations';
import { OutbreakReport, RiskZone, ReportStatus, BoundingBox } from './types';
import { ShieldCheck } from 'lucide-react';

export function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'mobile'>('dashboard');
  const [reports, setReports] = useState<OutbreakReport[]>([]);
  const [zones, setZones] = useState<RiskZone[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState<boolean>(false);
  const [activeBBox, setActiveBBox] = useState<BoundingBox | null>(null);

  // Language State: 'en' or 'si' (Sinhala)
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('lankahealth_lang_v1') as Language) || 'si';
  });

  // Dark / Light Theme State (default: 'light' so it's clean and familiar, or remembered)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('lankahealth_theme_v1');
    return (saved as 'dark' | 'light') || 'light';
  });

  // Map Provider State (defaults to 'osm')
  const [mapConfig, setMapConfig] = useState<MapConfig>(() => getStoredMapConfig());

  // Apply class on both html and body for 100% reliable Tailwind theme toggle
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
      body.classList.add('dark', 'bg-slate-950', 'text-slate-100');
      body.classList.remove('light', 'bg-slate-50', 'text-slate-900');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      body.classList.remove('dark', 'bg-slate-950', 'text-slate-100');
      body.classList.add('light', 'bg-slate-50', 'text-slate-900');
    }
    localStorage.setItem('lankahealth_theme_v1', theme);
  }, [theme]);

  // Persist language choice
  useEffect(() => {
    localStorage.setItem('lankahealth_lang_v1', lang);
  }, [lang]);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'si' : 'en'));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const isSupabaseConnected = !!getSupabase();
  const t = translations[lang];

  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedReports, fetchedZones] = await Promise.all([
        fetchOutbreakReports(),
        fetchRiskZones(),
      ]);
      setReports(fetchedReports);
      setZones(fetchedZones);
      setMapConfig(getStoredMapConfig());
    } catch (err) {
      console.error('Failed to load geospatial data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id: string, newStatus: ReportStatus) => {
    await updateReportStatus(id, newStatus);
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    );
  };

  const handleSelectOnMap = (id: string) => {
    setSelectedReportId(id);
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const criticalZoneCount = zones.filter((z) => z.level === 'critical').length;

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} flex flex-col font-sans transition-colors duration-200`}>
      
      {/* Top Navigation */}
      <Navbar
        currentView={currentView}
        onViewChange={setCurrentView}
        openConfigModal={() => setIsConfigModalOpen(true)}
        criticalZoneCount={criticalZoneCount}
        reportCount={reports.length}
        isSupabaseConnected={isSupabaseConnected}
        onRefreshData={loadData}
        lang={lang}
        onToggleLang={toggleLanguage}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 space-y-5">
        
        {loading ? (
          <div className="h-[60vh] flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {lang === 'en' 
                ? 'Loading LankaHealth Surveillance Map...' 
                : 'ලංකාහෙල්ත් ඩෙංගු මර්දන සිතියම පූරණය වෙමින් පවතී...'}
            </p>
          </div>
        ) : currentView === 'dashboard' ? (
          /* Enterprise Web Portal (Health Management Suite) */
          <>
            <MetricsCards reports={reports} zones={zones} lang={lang} />

            {/* Interactive GIS Map */}
            <MapView
              reports={reports}
              zones={zones}
              onStatusChange={handleStatusChange}
              onViewportChange={setActiveBBox}
              selectedReportId={selectedReportId}
              onSelectReport={(r) => setSelectedReportId(r ? r.id : null)}
              lang={lang}
              theme={theme}
              mapProvider={mapConfig.provider}
              mapboxToken={mapConfig.mapboxToken}
            />

            {/* Incident Triage & Vector Logs */}
            <IncidentTable
              reports={reports}
              onStatusChange={handleStatusChange}
              onSelectOnMap={handleSelectOnMap}
              selectedReportId={selectedReportId}
              lang={lang}
            />
          </>
        ) : (
          /* Citizen Mobile Utility Interface */
          <CitizenMobileView
            zones={zones}
            onReportSubmitted={loadData}
            lang={lang}
          />
        )}

      </main>

      {/* Footer */}
      <footer className={`border-t ${theme === 'dark' ? 'border-slate-850 bg-slate-950 text-slate-400' : 'border-slate-200 bg-white text-slate-600'} py-6 px-4 text-xs transition-colors duration-200`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className={`${theme === 'dark' ? 'text-white' : 'text-slate-900'} font-bold`}>{t.brandTitle} {t.brandSubtitle}</span>
            <span>•</span>
            <span>{t.footerSubtitle}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" /> {t.rlsEnforced}
            </span>
            <span>{t.spatialIndexes}</span>
            <span>{t.wgs84}</span>
          </div>
        </div>
      </footer>

      {/* Database & Map Settings Modal */}
      <SupabaseConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onConfigSaved={loadData}
        lang={lang}
      />

    </div>
  );
}
export default App;
