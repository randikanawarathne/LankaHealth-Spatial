import React, { useState } from 'react';
import { OutbreakReport, ReportStatus, ReportType, FilterState } from '../types';
import { formatTimeAgo } from '../lib/geoUtils';
import { 
  Filter, 
  Search, 
  MapPin, 
  CheckCircle, 
  Clock, 
  AlertOctagon, 
  ExternalLink,
  ChevronRight,
  Shield,
  Eye
} from 'lucide-react';

interface IncidentTableProps {
  reports: OutbreakReport[];
  onStatusChange: (id: string, newStatus: ReportStatus) => void;
  onSelectOnMap: (id: string) => void;
  selectedReportId?: string | null;
}

export const IncidentTable: React.FC<IncidentTableProps> = ({
  reports,
  onStatusChange,
  onSelectOnMap,
  selectedReportId,
}) => {
  const [filter, setFilter] = useState<FilterState>({
    reportType: 'all',
    status: 'all',
    district: 'all',
    riskLevel: 'all',
    searchQuery: '',
  });

  // Extract unique districts
  const districts = Array.from(new Set(reports.map((r) => r.district || 'Western Province'))).sort();

  // Filtered reports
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
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      case 'investigating':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Search className="w-3 h-3" /> Investigating
          </span>
        );
      case 'action_taken':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Shield className="w-3 h-3" /> Action Taken
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle className="w-3 h-3" /> Resolved
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 lg:p-6 shadow-xl">
      
      {/* Header and Filter Matrix */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <span>Incident Triage & Vector Logs</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs font-mono">
              {filteredReports.length} of {reports.length}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time field officer dispatch and incident status lifecycle
          </p>
        </div>

        {/* Search bar */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search descriptions, districts..."
            value={filter.searchQuery}
            onChange={(e) => setFilter({ ...filter, searchQuery: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-4 text-xs">
        <span className="text-slate-500 flex items-center gap-1 font-medium">
          <Filter className="w-3.5 h-3.5" /> Filters:
        </span>

        {/* Type Filter */}
        <select
          value={filter.reportType}
          onChange={(e) => setFilter({ ...filter, reportType: e.target.value as any })}
          className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300 text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="all">All Report Types</option>
          <option value="suspected_case">🚨 Suspected Cases</option>
          <option value="breeding_site">💧 Breeding Sites</option>
        </select>

        {/* Status Filter */}
        <select
          value={filter.status}
          onChange={(e) => setFilter({ ...filter, status: e.target.value as any })}
          className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300 text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="investigating">Investigating</option>
          <option value="action_taken">Action Taken</option>
          <option value="resolved">Resolved</option>
        </select>

        {/* District Filter */}
        <select
          value={filter.district}
          onChange={(e) => setFilter({ ...filter, district: e.target.value })}
          className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300 text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="all">All Districts</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {(filter.reportType !== 'all' || filter.status !== 'all' || filter.district !== 'all' || filter.searchQuery) && (
          <button
            onClick={() => setFilter({ reportType: 'all', status: 'all', district: 'all', riskLevel: 'all', searchQuery: '' })}
            className="text-emerald-400 hover:text-emerald-300 text-xs underline underline-offset-2 ml-auto"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
              <th className="py-3 px-3">Type</th>
              <th className="py-3 px-3">Incident Description</th>
              <th className="py-3 px-3">District & Coordinates</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Age</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-sans">
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  No incident reports match the active filters.
                </td>
              </tr>
            ) : (
              filteredReports.map((report) => {
                const isSelected = selectedReportId === report.id;
                return (
                  <tr
                    key={report.id}
                    className={`transition-colors group hover:bg-slate-800/40 ${
                      isSelected ? 'bg-emerald-950/30 border-l-2 border-emerald-500' : ''
                    }`}
                  >
                    {/* Type Column */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      {report.report_type === 'suspected_case' ? (
                        <div className="flex items-center gap-1.5 text-rose-400 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                          <span>Suspected Case</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                          <span>Breeding Site</span>
                        </div>
                      )}
                    </td>

                    {/* Description Column */}
                    <td className="py-3 px-3 max-w-xs md:max-w-md">
                      <p className="text-slate-200 line-clamp-2 leading-relaxed font-medium">
                        {report.description}
                      </p>
                    </td>

                    {/* District & Coordinates */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="text-slate-300 font-medium">{report.district || 'Colombo'}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {report.lat.toFixed(4)}°N, {report.lng.toFixed(4)}°E
                      </div>
                    </td>

                    {/* Status Column */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      {getStatusBadge(report.status)}
                    </td>

                    {/* Age Column */}
                    <td className="py-3 px-3 whitespace-nowrap text-slate-400">
                      {formatTimeAgo(report.created_at)}
                    </td>

                    {/* Actions Column */}
                    <td className="py-3 px-3 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        <button
                          onClick={() => onSelectOnMap(report.id)}
                          title="Locate on GIS Map"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* Lifecycle change button */}
                        <select
                          value={report.status}
                          onChange={(e) => onStatusChange(report.id, e.target.value as ReportStatus)}
                          className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="pending">Mark Pending</option>
                          <option value="investigating">Mark Investigating</option>
                          <option value="action_taken">Mark Action Taken</option>
                          <option value="resolved">Mark Resolved</option>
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
