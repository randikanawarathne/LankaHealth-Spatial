import React, { useState } from 'react';
import { 
  X, 
  Database, 
  CheckCircle, 
  Key, 
  Link, 
  RotateCcw,
  Code2,
  Map as MapIcon,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import { 
  getStoredConfig, 
  saveStoredConfig, 
  resetToSeedData, 
  getStoredMapConfig,
  saveStoredMapConfig,
  MapProvider
} from '../lib/supabase';
import { Language, translations } from '../lib/translations';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: () => void;
  lang: Language;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved,
  lang,
}) => {
  if (!isOpen) return null;

  const t = translations[lang];

  const currentCfg = getStoredConfig();
  const currentMapCfg = getStoredMapConfig();

  const [url, setUrl] = useState(currentCfg.url);
  const [anonKey, setAnonKey] = useState(currentCfg.anonKey);
  const [mapProvider, setMapProvider] = useState<MapProvider>(currentMapCfg.provider);
  const [mapboxToken, setMapboxToken] = useState(currentMapCfg.mapboxToken || '');
  const [showMapboxHelp, setShowMapboxHelp] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredConfig({ url: url.trim(), anonKey: anonKey.trim() });
    saveStoredMapConfig({ provider: mapProvider, mapboxToken: mapboxToken.trim() });
    setTestResult(lang === 'en' ? 'Configuration saved and applied.' : 'සැකසුම් සාර්ථකව සුරකින ලදී.');
    setTimeout(() => {
      onConfigSaved();
      onClose();
    }, 1000);
  };

  const handleResetData = () => {
    const msg = lang === 'en'
      ? 'Reset database to clean Sri Lanka seed data (Colombo, Gampaha, Kandy, Galle, Kurunegala)?'
      : 'ශ්‍රී ලංකා මූලික ආදර්ශ දත්ත නැවත පිහිටුවන්නද?';
    if (confirm(msg)) {
      resetToSeedData();
      onConfigSaved();
      alert(lang === 'en' 
        ? 'Local geospatial store re-seeded with official Sri Lanka outbreak coordinates.'
        : 'මූලික ආදර්ශ දත්ත සාර්ථකව පිහිටුවන ලදී.'
      );
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t.modalTitle}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.modalSubtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto flex-1">
          
          {/* Free Map & Standalone Notice */}
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-slate-950 border border-emerald-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
            <Code2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-emerald-950 dark:text-white">{t.standaloneNoticeTitle}</span>
              <p className="text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                {t.standaloneNoticeDesc}
              </p>
            </div>
          </div>

          {/* Section: Map API Provider */}
          <div className="pt-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <MapIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t.mapProviderLabel}</span>
            </label>
            <select
              value={mapProvider}
              onChange={(e) => setMapProvider(e.target.value as MapProvider)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-medium"
            >
              <option value="carto">{t.providerCartoDark}</option>
              <option value="osm">{t.providerOsm}</option>
              <option value="mapbox">{t.providerMapbox}</option>
            </select>
          </div>

          {/* Mapbox Token Field if Mapbox selected */}
          {mapProvider === 'mapbox' && (
            <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.mapboxTokenLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setShowMapboxHelp(!showMapboxHelp)}
                  className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>{t.howToGetMapbox}</span>
                </button>
              </div>

              <input
                type="text"
                placeholder={t.mapboxTokenPlaceholder}
                value={mapboxToken}
                onChange={(e) => setMapboxToken(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 font-mono placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
              />

              {showMapboxHelp && (
                <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 rounded-lg text-[11px] text-blue-800 dark:text-blue-300 leading-relaxed">
                  <div className="font-bold mb-1">How to obtain a free Mapbox Public Token:</div>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Go to <a href="https://account.mapbox.com/auth/signup/" target="_blank" rel="noreferrer" className="underline font-bold inline-flex items-center gap-0.5">mapbox.com <ExternalLink className="w-2.5 h-2.5" /></a> and sign up for a free account.</li>
                    <li>Open your account dashboard at <code className="bg-blue-100 dark:bg-blue-900/60 px-1 py-0.5 rounded">account.mapbox.com</code>.</li>
                    <li>Copy your <strong>Default public token</strong> (starts with <code className="font-mono">pk.eyJ...</code>).</li>
                    <li>Paste it above and click Save. Mapbox offers 50,000 free map loads every month.</li>
                  </ol>
                </div>
              )}
            </div>
          )}

          {/* Section: Supabase PostGIS Database */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.supabaseUrlLabel}
              </label>
              <div className="relative">
                <Link className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="https://your-project-id.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.supabaseKeyLabel}
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>
          </div>

          {testResult && (
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{testResult}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={handleResetData}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.resetSeedBtn}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/20 transition-colors"
              >
                {t.saveConnectBtn}
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
