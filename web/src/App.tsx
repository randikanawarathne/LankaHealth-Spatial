import React, { useState, useEffect } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { MetricsCards } from './components/MetricsCards';
import { MapView } from './components/MapView';
import { IncidentTable } from './components/IncidentTable';
import { CitizenMobileView } from './components/CitizenMobileView';
import { NewReportModal } from './components/NewReportModal';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { 
  fetchOutbreakReports, 
  fetchRiskZones, 
  updateReportStatus, 
  getStoredMapConfig,
  MapConfig
} from './lib/supabase';
import { Language, translations } from './lib/translations';
import { OutbreakReport, RiskZone, ReportStatus } from './types';
import { ShieldCheck } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');
  const [reports, setReports] = useState<OutbreakReport[]>([]);
  const [zones, setZones] = useState<RiskZone[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  // Modals state
  const [isNewReportOpen, setIsNewReportOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // Language: defaults to Sinhala ('si')
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('lankahealth_lang_v1') as Language) || 'si';
  });

  // Theme: defaults to 'light' for high clarity, clean SaaS look
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('lankahealth_theme_v1');
    return (saved as 'dark' | 'light') || 'light';
  });

  // Map Provider (defaults to 'osm' - OpenStreetMap)
  const [mapConfig, setMapConfig] = useState<MapConfig>(() => getStoredMapConfig());

  // Apply dark / light class to root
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
      console.error('Failed to load data:', err);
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
    setActiveTab('map');
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} flex flex-col font-sans transition-colors duration-200`}>
      
      {/* Top Clean Navigation */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenNewReport={() => setIsNewReportOpen(true)}
        openConfigModal={() => setIsConfigModalOpen(true)}
        lang={lang}
        onToggleLang={toggleLanguage}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 space-y-6">
        
        {loading ? (
          <div className="h-[65vh] flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {lang === 'en' ? 'Loading LankaHealth System...' : 'ලංකාහෙල්ත් පද්ධතිය පූරණය වෙමින් පවතී...'}
            </p>
          </div>
        ) : (
          <>
            {/* Always visible 4 executive KPI cards */}
            <MetricsCards reports={reports} zones={zones} lang={lang} />

            {/* Tab 1: Live Interactive Map */}
            {activeTab === 'map' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <MapView
                  reports={reports}
                  zones={zones}
                  onStatusChange={handleStatusChange}
                  selectedReportId={selectedReportId}
                  onSelectReport={(r) => setSelectedReportId(r ? r.id : null)}
                  lang={lang}
                  theme={theme}
                  mapProvider={mapConfig.provider}
                  mapboxToken={mapConfig.mapboxToken}
                />
              </div>
            )}

            {/* Tab 2: Incident Records Table */}
            {activeTab === 'list' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <IncidentTable
                  reports={reports}
                  onStatusChange={handleStatusChange}
                  onSelectOnMap={handleSelectOnMap}
                  selectedReportId={selectedReportId}
                  lang={lang}
                />
              </div>
            )}

            {/* Tab 3: Citizen Mobile App */}
            {activeTab === 'mobile' && (
              <div className="animate-in fade-in duration-200">
                <CitizenMobileView
                  zones={zones}
                  onReportSubmitted={loadData}
                  lang={lang}
                />
              </div>
            )}
          </>
        )}

      </main>

      {/* Clean Footer */}
      <footer className={`border-t ${theme === 'dark' ? 'border-slate-800 bg-slate-950 text-slate-400' : 'border-slate-200 bg-white text-slate-500'} py-6 px-4 text-xs transition-colors duration-200`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className={`${theme === 'dark' ? 'text-white' : 'text-slate-900'} font-bold`}>
              🇱🇰 {t.brandTitle}
            </span>
            <span>•</span>
            <span>{t.footerNote}</span>
          </div>
          <div className="flex items-center gap-4 text-emerald-600 dark:text-emerald-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> {t.footerMinistry}
            </span>
          </div>
        </div>
      </footer>

      {/* New Report Modal */}
      <NewReportModal
        isOpen={isNewReportOpen}
        onClose={() => setIsNewReportOpen(false)}
        onReportCreated={loadData}
        lang={lang}
      />

      {/* Settings Modal */}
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
