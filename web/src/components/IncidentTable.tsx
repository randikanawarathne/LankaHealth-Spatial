import React, { useState } from 'react';
import { OutbreakReport, ReportStatus, FilterState } from '../types';
import { formatTimeAgo } from '../lib/geoUtils';
import { Language, translations } from '../lib/translations';
import { 
  Filter, 
  Search, 
  CheckCircle, 
  Clock, 
  Shield, 
  Eye 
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

  const [filter, setFilter] = useState<FilterState>({
    reportType: 'all',
    status: 'all',
    district: 'all',
    riskLevel: 'all',
    searchQuery: '',
  });

  const districts = Array.from(new Set(reports.map((r) => r.district || 'Western Province'))).sort();

  const filteredReports = reports.filter((r) => {
    if (filter.reportType !== 'all' && r.report_type !== filter.reportType) return false;
    if (filter.status !== 'all' && r.status !== filter.status) return false;
    if (filter.district !== 'all' && r.district !== filter.district) return false;
    if (filter.searchQuery.trim() !== '') {
      const q = filter.searchQuery.toLowerCase();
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
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Clock className="w-3 h-3" /> {t.statusPending}
          </span>
        );
      case 'investigating':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Search className="w-3 h-3" /> {t.statusInvestigating}
          </span>
        );
      case 'action_taken':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
            <Shield className="w-3 h-3" /> {t.statusActionTaken}
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle className="w-3 h-3" /> {t.statusResolved}
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 lg:p-6 shadow-xl transition-colors duration-200">
      
      {/* Header and Filter Matrix */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>{t.incidentTriageTitle}</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono">
              {filteredReports.length} / {reports.length}
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.incidentTriageSubtitle}
          </p>
        </div>

        {/* Search bar */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={filter.searchQuery}
            onChange={(e) => setFilter({ ...filter, searchQuery: e.target.value })}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-4 text-xs">
        <span className="text-slate-500 flex items-center gap-1 font-medium">
          <Filter className="w-3.5 h-3.5" /> {t.filtersLabel}
        </span>

        {/* Type Filter */}
        <select
          value={filter.reportType}
          onChange={(e) => setFilter({ ...filter, reportType: e.target.value as any })}
          className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-slate-700 dark:text-slate-300 text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="all">{t.allTypes}</option>
          <option value="suspected_case">🚨 {t.suspectedCase}</option>
          <option value="breeding_site">💧 {t.breedingSite}</option>
        </select>

        {/* Status Filter */}
        <select
          value={filter.status}
          onChange={(e) => setFilter({ ...filter, status: e.target.value as any })}
          className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-slate-700 dark:text-slate-300 text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="all">{t.allStatuses}</option>
          <option value="pending">{t.statusPending}</option>
          <option value="investigating">{t.statusInvestigating}</option>
          <option value="action_taken">{t.statusActionTaken}</option>
          <option value="resolved">{t.statusResolved}</option>
        </select>

        {/* District Filter */}
        <select
          value={filter.district}
          onChange={(e) => setFilter({ ...filter, district: e.target.value })}
          className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-slate-700 dark:text-slate-300 text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="all">{t.allDistricts}</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {(filter.reportType !== 'all' || filter.status !== 'all' || filter.district !== 'all' || filter.searchQuery) && (
          <button
            onClick={() => setFilter({ reportType: 'all', status: 'all', district: 'all', riskLevel: 'all', searchQuery: '' })}
            className="text-emerald-600 dark:text-emerald-400 hover:underline text-xs ml-auto"
          >
            {t.clearFilters}
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
              <th className="py-3 px-3">{t.colType}</th>
              <th className="py-3 px-3">{t.colDescription}</th>
              <th className="py-3 px-3">{t.colLocation}</th>
              <th className="py-3 px-3">{t.colStatus}</th>
              <th className="py-3 px-3">{t.colAge}</th>
              <th className="py-3 px-3 text-right">{t.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 font-sans">
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 dark:text-slate-500">
                  {t.noReportsFound}
                </td>
              </tr>
            ) : (
              filteredReports.map((report) => {
                const isSelected = selectedReportId === report.id;
                return (
                  <tr
                    key={report.id}
                    className={`transition-colors group hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                      isSelected ? 'bg-emerald-50 dark:bg-emerald-950/30 border-l-2 border-emerald-500' : ''
                    }`}
                  >
                    <td className="py-3 px-3 whitespace-nowrap">
                      {report.report_type === 'suspected_case' ? (
                        <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                          <span>{t.suspectedCase}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                          <span>{t.breedingSite}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3 max-w-xs md:max-w-md">
                      <p className="text-slate-800 dark:text-slate-200 line-clamp-2 leading-relaxed font-medium">
                        {report.description}
                      </p>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="text-slate-800 dark:text-slate-300 font-medium">{report.district || 'Colombo'}</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                        {report.lat.toFixed(4)}°N, {report.lng.toFixed(4)}°E
                      </div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      {getStatusBadge(report.status)}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {formatTimeAgo(report.created_at)}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onSelectOnMap(report.id)}
                          title={t.locateOnMap}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <select
                          value={report.status}
                          onChange={(e) => onStatusChange(report.id, e.target.value as ReportStatus)}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-800 dark:text-slate-300 focus:outline-none focus:border-emerald-500"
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
