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
  getSupabase 
} from './lib/supabase';
import { OutbreakReport, RiskZone, ReportStatus, BoundingBox } from './types';
import { AlertCircle, HeartHandshake, ShieldCheck } from 'lucide-react';

export function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'mobile'>('dashboard');
  const [reports, setReports] = useState<OutbreakReport[]>([]);
  const [zones, setZones] = useState<RiskZone[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState<boolean>(false);
  const [activeBBox, setActiveBBox] = useState<BoundingBox | null>(null);

  const isSupabaseConnected = !!getSupabase();

  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedReports, fetchedZones] = await Promise.all([
        fetchOutbreakReports(),
        fetchRiskZones(),
      ]);
      setReports(fetchedReports);
      setZones(fetchedZones);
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
    // Smooth scroll to map
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const criticalZoneCount = zones.filter((z) => z.level === 'critical').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* Top Navigation */}
      <Navbar
        currentView={currentView}
        onViewChange={setCurrentView}
        openConfigModal={() => setIsConfigModalOpen(true)}
        criticalZoneCount={criticalZoneCount}
        reportCount={reports.length}
        isSupabaseConnected={isSupabaseConnected}
        onRefreshData={loadData}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 space-y-5">
        
        {loading ? (
          <div className="h-[60vh] flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-400 font-mono">
              Loading PostGIS Geometries & Dynamic Risk Boundaries...
            </p>
          </div>
        ) : currentView === 'dashboard' ? (
          /* Enterprise Web Portal (Health Management Suite) */
          <>
            <MetricsCards reports={reports} zones={zones} />

            {/* Interactive GIS Map */}
            <MapView
              reports={reports}
              zones={zones}
              onStatusChange={handleStatusChange}
              onViewportChange={setActiveBBox}
              selectedReportId={selectedReportId}
              onSelectReport={(r) => setSelectedReportId(r ? r.id : null)}
            />

            {/* Incident Triage & Vector Logs */}
            <IncidentTable
              reports={reports}
              onStatusChange={handleStatusChange}
              onSelectOnMap={handleSelectOnMap}
              selectedReportId={selectedReportId}
            />
          </>
        ) : (
          /* Citizen Mobile Utility Interface */
          <CitizenMobileView
            zones={zones}
            onReportSubmitted={loadData}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold">LankaHealth Spatial</span>
            <span>•</span>
            <span>PostGIS Relational Engine · Sri Lanka Vector Mitigation 2026</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> RLS Enforced
            </span>
            <span>GIST Spatial Indexes</span>
            <span>WGS 84 (SRID 4326)</span>
          </div>
        </div>
      </footer>

      {/* Database Connection Modal */}
      <SupabaseConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onConfigSaved={loadData}
      />

    </div>
  );
}
export default App;
