import React from 'react';
import { 
  ShieldAlert, 
  Smartphone, 
  Monitor, 
  Database, 
  RefreshCw,
  Sun,
  Moon,
  Globe
} from 'lucide-react';
import { Language, translations } from '../lib/translations';

interface NavbarProps {
  currentView: 'dashboard' | 'mobile';
  onViewChange: (view: 'dashboard' | 'mobile') => void;
  openConfigModal: () => void;
  criticalZoneCount: number;
  reportCount: number;
  isSupabaseConnected: boolean;
  onRefreshData: () => void;
  lang: Language;
  onToggleLang: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onViewChange,
  openConfigModal,
  criticalZoneCount,
  reportCount,
  isSupabaseConnected,
  onRefreshData,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
}) => {
  const t = translations[lang];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md px-4 lg:px-6 py-3 transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        
        {/* Brand identity */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center shrink-0">
            <span className="text-xl">🇱🇰</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                {t.brandTitle} <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{t.brandSubtitle}</span>
              </h1>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold hidden sm:inline-block">
                {t.brandTag}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden md:block">
              {t.systemDescription}
            </p>
          </div>
        </div>

        {/* View Switcher: Enterprise Web Portal vs Mobile Citizen Utility */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl shadow-inner">
          <button
            onClick={() => onViewChange('dashboard')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentView === 'dashboard'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">{t.healthManagementSuite}</span>
            <span className="sm:hidden">{t.dashboard}</span>
          </button>

          <button
            onClick={() => onViewChange('mobile')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentView === 'mobile'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">{t.citizenFieldApp}</span>
            <span className="sm:hidden">{t.mobile}</span>
          </button>
        </div>

        {/* Action Controls: Language, Theme, Refresh & DB Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Critical zone pill badge */}
          {criticalZoneCount > 0 && (
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium">
              <ShieldAlert className="w-3.5 h-3.5 animate-pulse text-rose-500" />
              <span>{criticalZoneCount} {t.criticalZones}</span>
            </div>
          )}

          {/* Sinhala / English Language Switcher */}
          <button
            onClick={onToggleLang}
            title={t.toggleLang}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 text-xs font-bold transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'en' ? 'සිංහල' : 'ENG'}</span>
          </button>

          {/* Dark / Light Theme Toggle */}
          <button
            onClick={onToggleTheme}
            title={t.toggleTheme}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Refresh Feed */}
          <button
            onClick={onRefreshData}
            title={t.refreshFeed}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* DB & Map Settings */}
          <button
            onClick={openConfigModal}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              isSupabaseConnected
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden lg:inline">
              {isSupabaseConnected ? t.supabaseConnected : t.dbSettings}
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                isSupabaseConnected ? 'bg-emerald-500 animate-ping' : 'bg-amber-400'
              }`}
            />
          </button>

        </div>

      </div>
    </header>
  );
};
