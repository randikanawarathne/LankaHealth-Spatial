import React from 'react';
import { 
  HeartPulse, 
  Droplets, 
  ShieldAlert, 
  CheckCircle2 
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
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;
  const inProgressCount = reports.filter((r) => r.status === 'action_taken' || r.status === 'investigating').length;

  const resolutionRate = totalReports > 0 
    ? Math.round(((resolvedCount + inProgressCount) / totalReports) * 100) 
    : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
      
      {/* 1. Suspected Cases */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <HeartPulse className="w-6 h-6" />
        </div>
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {suspectedCases}
          </div>
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {t.kpiCases}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.kpiCasesSub}
          </div>
        </div>
      </div>

      {/* 2. Breeding Sites */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Droplets className="w-6 h-6" />
        </div>
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {breedingSites}
          </div>
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {t.kpiSites}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.kpiSitesSub}
          </div>
        </div>
      </div>

      {/* 3. High Risk Zones */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {zones.length}
          </div>
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {t.kpiZones}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.kpiZonesSub}
          </div>
        </div>
      </div>

      {/* 4. Resolved / Action Taken */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {resolutionRate}%
          </div>
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {t.kpiResolved}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {resolvedCount} {lang === 'en' ? 'Sites Cleaned' : 'ස්ථාන පිරිසිදු කර ඇත'}
          </div>
        </div>
      </div>

    </div>
  );
};
