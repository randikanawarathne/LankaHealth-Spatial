import React from 'react';
import { 
  ShieldAlert, 
  MapPin, 
  Smartphone, 
  Monitor, 
  Database, 
  RefreshCw,
  Bell,
  Activity
} from 'lucide-react';

interface NavbarProps {
  currentView: 'dashboard' | 'mobile';
  onViewChange: (view: 'dashboard' | 'mobile') => void;
  openConfigModal: () => void;
  criticalZoneCount: number;
  reportCount: number;
  isSupabaseConnected: boolean;
  onRefreshData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onViewChange,
  openConfigModal,
  criticalZoneCount,
  reportCount,
  isSupabaseConnected,
  onRefreshData,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-4 lg:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
            <span className="text-xl">🇱🇰</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                LankaHealth <span className="text-emerald-400 font-extrabold">Spatial</span>
              </h1>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                PostGIS 3.4
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Vector Surveillance & Real-Time Proximity Mitigation System
            </p>
          </div>
        </div>

        {/* View Switcher: Enterprise Web Portal vs Mobile Citizen Utility */}
        <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl shadow-inner">
          <button
            onClick={() => onViewChange('dashboard')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentView === 'dashboard'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span className="hidden md:inline">Health Management Suite</span>
            <span className="md:hidden">Dashboard</span>
          </button>

          <button
            onClick={() => onViewChange('mobile')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentView === 'mobile'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span className="hidden md:inline">Citizen Field App</span>
            <span className="md:hidden">Mobile</span>
          </button>
        </div>

        {/* Action Controls & Database Status */}
        <div className="flex items-center gap-2.5">
          {criticalZoneCount > 0 && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
              <ShieldAlert className="w-3.5 h-3.5 animate-pulse text-rose-400" />
              <span>{criticalZoneCount} Critical Zones</span>
            </div>
          )}

          <button
            onClick={onRefreshData}
            title="Refresh Geospatial Feed"
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={openConfigModal}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              isSupabaseConnected
                ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/40'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">
              {isSupabaseConnected ? 'Supabase Connected' : 'DB / Seed Settings'}
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                isSupabaseConnected ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'
              }`}
            />
          </button>
        </div>

      </div>
    </header>
  );
};
