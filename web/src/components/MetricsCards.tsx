import React from 'react';
import { 
  AlertTriangle, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  TrendingUp, 
  Flame,
  Activity,
  ShieldCheck
} from 'lucide-react';
import { OutbreakReport, RiskZone } from '../types';

interface MetricsCardsProps {
  reports: OutbreakReport[];
  zones: RiskZone[];
}

export const MetricsCards: React.FC<MetricsCardsProps> = ({ reports, zones }) => {
  const totalReports = reports.length;
  const suspectedCases = reports.filter((r) => r.report_type === 'suspected_case').length;
  const breedingSites = reports.filter((r) => r.report_type === 'breeding_site').length;
  
  const pendingCount = reports.filter((r) => r.status === 'pending').length;
  const activeActionCount = reports.filter((r) => r.status === 'action_taken' || r.status === 'investigating').length;
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;

  const criticalZones = zones.filter((z) => z.level === 'critical');
  const highZones = zones.filter((z) => z.level === 'high');

  // Resolution efficiency percentage
  const resolutionRate = totalReports > 0 ? Math.round(((resolvedCount + activeActionCount) / totalReports) * 100) : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-4">
      
      {/* 1. Target Latency SLA Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Response SLA</span>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-white">&lt; 28 min</span>
          <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" /> -98.6%
          </span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Previous baseline: 72 hrs</span>
          <span className="font-semibold text-emerald-400">Real-time GPS</span>
        </div>
      </div>

      {/* 2. Active Risk Clusters Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Hotspots</span>
          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
            <Flame className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-white">{zones.length}</span>
          <span className="text-xs text-rose-400 font-medium">
            ({criticalZones.length} Critical, {highZones.length} High)
          </span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span>PostGIS ST_DWithin</span>
          <span className="text-rose-400 font-semibold">Active Geofences</span>
        </div>
      </div>

      {/* 3. Incidents Logged Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Reports</span>
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
            <Activity className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-white">{totalReports}</span>
          <span className="text-xs text-slate-400">
            ({suspectedCases} Cases · {breedingSites} Sites)
          </span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span>{pendingCount} Pending Dispatch</span>
          <span className="text-amber-400 font-semibold">{pendingCount > 0 ? 'Action Needed' : 'Nominal'}</span>
        </div>
      </div>

      {/* 4. Vector Containment Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Containment Rate</span>
          <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-white">{resolutionRate}%</span>
          <span className="text-xs text-teal-400 font-medium">{resolvedCount} Cleared</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span>{activeActionCount} Under Treatment</span>
          <span className="text-teal-400 font-semibold">Field Active</span>
        </div>
      </div>

    </div>
  );
};
