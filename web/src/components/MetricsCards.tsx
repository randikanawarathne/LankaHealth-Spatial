import React from 'react';
import { 
  Clock, 
  TrendingUp, 
  Flame,
  Activity,
  ShieldCheck
} from 'lucide-react';
import { OutbreakReport, RiskZone } from '../types';
import { Language, translations } from '../lib/translations';

interface MetricsCardsProps {
  reports: OutbreakReport[];
  zones: RiskZone[];
  lang: Language;
}

export const MetricsCards: React.FC<MetricsCardsProps> = ({ reports, zones, lang }) => {
  const t = translations[lang];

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
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.responseSla}</span>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">&lt; 28 min</span>
          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" /> -98.6%
          </span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span>{t.previousBaseline}</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">{t.realTimeGps}</span>
        </div>
      </div>

      {/* 2. Active Risk Clusters Card */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.activeHotspots}</span>
          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <Flame className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{zones.length}</span>
          <span className="text-xs text-rose-600 dark:text-rose-400 font-medium">
            {t.criticalHighZones(criticalZones.length, highZones.length)}
          </span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span>PostGIS ST_DWithin</span>
          <span className="text-rose-600 dark:text-rose-400 font-semibold">{t.activeGeofences}</span>
        </div>
      </div>

      {/* 3. Incidents Logged Card */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.totalReports}</span>
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Activity className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{totalReports}</span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {t.casesSites(suspectedCases, breedingSites)}
          </span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span>{pendingCount} {t.pendingDispatch}</span>
          <span className="text-amber-600 dark:text-amber-400 font-semibold">{pendingCount > 0 ? t.actionNeeded : t.nominal}</span>
        </div>
      </div>

      {/* 4. Vector Containment Card */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.containmentRate}</span>
          <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{resolutionRate}%</span>
          <span className="text-xs text-teal-600 dark:text-teal-400 font-medium">{resolvedCount} {t.cleared}</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span>{activeActionCount} {t.underTreatment}</span>
          <span className="text-teal-600 dark:text-teal-400 font-semibold">{t.fieldActive}</span>
        </div>
      </div>

    </div>
  );
};
