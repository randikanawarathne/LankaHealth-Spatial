import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Send, 
  CheckCircle2, 
  AlertTriangle,
  Droplets,
  HeartPulse,
  Navigation
} from 'lucide-react';
import { ReportType } from '../types';
import { submitIncidentReport } from '../lib/supabase';
import { Language, translations } from '../lib/translations';

interface NewReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReportCreated: () => void;
  lang: Language;
}

export const NewReportModal: React.FC<NewReportModalProps> = ({
  isOpen,
  onClose,
  onReportCreated,
  lang,
}) => {
  if (!isOpen) return null;

  const t = translations[lang];

  const [reportType, setReportType] = useState<ReportType>('suspected_case');
  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 6.9147, lng: 79.8778 });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const cityCoords: Record<string, { lat: number; lng: number }> = {
    Colombo: { lat: 6.9271, lng: 79.8612 },
    Gampaha: { lat: 7.0840, lng: 79.9946 },
    Negombo: { lat: 7.2008, lng: 79.8737 },
    Kandy: { lat: 7.2906, lng: 80.6337 },
    Galle: { lat: 6.0535, lng: 80.2210 },
    Matara: { lat: 5.9496, lng: 80.5469 },
    Kurunegala: { lat: 7.4863, lng: 80.3623 },
    Kalutara: { lat: 6.5854, lng: 79.9607 },
  };

  const handleCityChange = (cityName: string) => {
    setDistrict(cityName);
    if (cityCoords[cityName]) {
      setCoords(cityCoords[cityName]);
    }
  };

  const handleDetectGPS = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            lat: Number(pos.coords.latitude.toFixed(4)),
            lng: Number(pos.coords.longitude.toFixed(4)),
          });
        },
        () => {
          alert(lang === 'en' ? 'Using default city location' : 'නගරයේ පෙරනිමි ස්ථානය භාවිතා වේ');
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      alert(lang === 'en' ? 'Please provide a short description' : 'කරුණාකර කෙටි විස්තරයක් ඇතුළත් කරන්න');
      return;
    }

    setSubmitting(true);
    const result = await submitIncidentReport(
      coords.lat,
      coords.lng,
      reportType,
      `[${district}] ${description}`
    );
    setSubmitting(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onReportCreated();
        onClose();
      }, 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>{t.modalReportTitle}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.modalReportSubtitle}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {success ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Report Received Successfully!' : 'වාර්තාව සාර්ථකව ලැබිණි!'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
              {t.reportSuccess}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Category selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                {t.fieldNature}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setReportType('suspected_case')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    reportType === 'suspected_case'
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 ring-2 ring-rose-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1.5 rounded-lg bg-rose-500 text-white">
                      <HeartPulse className="w-4 h-4" />
                    </span>
                    <span className="font-bold text-xs">{t.optCase}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    {t.optCaseSub}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setReportType('breeding_site')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    reportType === 'breeding_site'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 ring-2 ring-amber-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1.5 rounded-lg bg-amber-500 text-white">
                      <Droplets className="w-4 h-4" />
                    </span>
                    <span className="font-bold text-xs">{t.optSite}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    {t.optSiteSub}
                  </p>
                </button>
              </div>
            </div>

            {/* City & GPS Location */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'en' ? 'Select District / City' : 'දිස්ත්‍රික්කය / නගරය'}
                </label>
                <select
                  value={district}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  {Object.keys(cityCoords).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t.fieldLocation}
                </label>
                <button
                  type="button"
                  onClick={handleDetectGPS}
                  className="w-full flex items-center justify-center gap-1.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-700 dark:text-slate-300 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-mono">{coords.lat.toFixed(2)}°N, {coords.lng.toFixed(2)}°E</span>
                </button>
              </div>
            </div>

            {/* Description Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t.fieldNote}
              </label>
              <textarea
                rows={3}
                required
                placeholder={t.fieldNotePlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 leading-relaxed"
              />
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                {t.btnCancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/20 transition-all disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? t.btnSubmitting : t.btnSubmitReport}</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

