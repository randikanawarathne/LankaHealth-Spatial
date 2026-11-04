import React, { useState } from 'react';
import { OutbreakReport, ReportStatus, FilterState } from '../types';
import { formatTimeAgo } from '../lib/geoUtils';
import { Language, translations } from '../lib/translations';
import { 
  Search, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  Eye,
  HeartPulse,
  Droplets,
  ArrowUpDown
} from 'lucide-react';

interface IncidentTableProps {
  reports: OutbreakReport[];
  onStatusChange: (id: string, newStatus: ReportStatus) => void;
  onSelectOnMap: (id: string) => void;
  selectedReportId?: string | null;
  lang: Language;
}

export const IncidentTable: React.FC<IncidentTableProps> = ({
  reports,
  onStatusChange,
  onSelectOnMap,
  selectedReportId,
  lang,
}) => {
  const t = translations[lang];

  const [filterType, setFilterType] = useState<'all' | 'suspected_case' | 'breeding_site'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filteredReports = reports.filter((r) => {
    if (filterType !== 'all' && r.report_type !== filterType) return false;
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchDesc = r.description.toLowerCase().includes(q);
      const matchDistrict = (r.district || '').toLowerCase().includes(q);
      if (!matchDesc && !matchDistrict) return false;
    }
    return true;
  });

  const getStatusBadge = (status: ReportStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            <Clock className="w-3.5 h-3.5" />
            <span>{t.statusPending}</span>
          </span>
        );
      case 'investigating':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
            <Search className="w-3.5 h-3.5" />
            <span>{t.statusInvestigating}</span>
          </span>
        );
      case 'action_taken':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{t.statusActionTaken}</span>
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{t.statusResolved}</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-4 lg:p-6 space-y-4">
      
      {/* Search and Filters Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Quick Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterType === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            {t.filterAll} ({reports.length})
          </button>

          <button
            onClick={() => setFilterType('suspected_case')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterType === 'suspected_case'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>{t.filterCasesOnly}</span>
          </button>

          <button
            onClick={() => setFilterType('breeding_site')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterType === 'breeding_site'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>{t.filterSitesOnly}</span>
          </button>

        </div>

      </div>

      {/* Table list */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold text-[11px]">
              <th className="py-3 px-3">{t.tableColType}</th>
              <th className="py-3 px-3">{t.tableColDetails}</th>
              <th className="py-3 px-3">{t.tableColLocation}</th>
              <th className="py-3 px-3">{t.tableColStatus}</th>
              <th className="py-3 px-3">{t.tableColTime}</th>
              <th className="py-3 px-3 text-right">{t.tableColAction}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  {t.emptyTable}
                </td>
              </tr>
            ) : (
              filteredReports.map((report) => {
                const isSelected = selectedReportId === report.id;
                const isCase = report.report_type === 'suspected_case';

                return (
                  <tr
                    key={report.id}
                    className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                      isSelected ? 'bg-emerald-50 dark:bg-emerald-950/30' : ''
                    }`}
                  >
                    {/* Category */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      {isCase ? (
                        <span className="inline-flex items-center gap-1.5 font-bold text-rose-600 dark:text-rose-400">
                          <HeartPulse className="w-4 h-4" />
                          <span>{t.optCase}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
                          <Droplets className="w-4 h-4" />
                          <span>{t.optSite}</span>
                        </span>
                      )}
                    </td>

                    {/* Description */}
                    <td className="py-3 px-3 max-w-sm">
                      <p className="text-slate-800 dark:text-slate-200 font-medium line-clamp-2">
                        {report.description}
                      </p>
                    </td>

                    {/* Location */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {report.district || 'Colombo'}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {report.lat.toFixed(3)}°N, {report.lng.toFixed(3)}°E
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      {getStatusBadge(report.status)}
                    </td>

                    {/* Time */}
                    <td className="py-3 px-3 whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {formatTimeAgo(report.created_at)}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        
                        <button
                          onClick={() => onSelectOnMap(report.id)}
                          title={t.btnLocateMap}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <select
                          value={report.status}
                          onChange={(e) => onStatusChange(report.id, e.target.value as ReportStatus)}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                        >
                          <option value="pending">{t.statusPending}</option>
                          <option value="investigating">{t.statusInvestigating}</option>
                          <option value="action_taken">{t.statusActionTaken}</option>
                          <option value="resolved">{t.statusResolved}</option>
                        </select>

                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
