// Settings Component - Personalization, Data Management
import { useState } from 'react';
import {
  Globe, Moon, Sun, Shield, Database, Download, Upload, Trash2,
  RefreshCw, Mail, MessageCircle, Edit2, Target, Wand2
} from 'lucide-react';
import { AppSettings } from '../types';
import { CURRENCIES, CurrencyInfo } from '../utils/currency';
import {
  saveSettings, clearAllData, factoryReset, exportData, importData
} from '../utils/storage';
import {
  downloadBackup, shareBackupViaWhatsApp, emailBackup
} from '../utils/export';
import { Language, t } from '../utils/translations';
import { LanguagePicker, getLanguageMeta } from './LanguagePicker';
import { DataMigrationWizard } from './DataMigrationWizard';

interface SettingsProps {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
  language: Language;
  onSwitchMode?: () => void;
}

export function Settings({ settings, onSettingsChange, language, onSwitchMode }: SettingsProps) {
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showMigrationWizard, setShowMigrationWizard] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState(settings.userName || '');

  const currentLangMeta = getLanguageMeta(settings.language);

  const handleLanguageChange = (lang: string) => {
    const newSettings = { ...settings, language: lang as Language };
    saveSettings(newSettings);
    onSettingsChange(newSettings);
    setShowLanguageModal(false);
  };

  const handleNameSave = () => {
    const newSettings = { ...settings, userName: editNameValue.trim() };
    saveSettings(newSettings);
    onSettingsChange(newSettings);
    setIsEditingName(false);
  };

  const handleThemeChange = (theme: 'light' | 'dark') => {
    const newSettings = { ...settings, theme };
    saveSettings(newSettings);
    onSettingsChange(newSettings);
  };

  const handleCurrencyChange = (currency: string) => {
    const newSettings = { ...settings, currency };
    saveSettings(newSettings);
    onSettingsChange(newSettings);
  };

  const handleDownloadBackup = () => {
    const jsonData = exportData();
    downloadBackup(jsonData);
  };

  const handleWhatsAppBackup = () => {
    const jsonData = exportData();
    shareBackupViaWhatsApp(jsonData);
  };

  const handleEmailBackup = () => {
    const jsonData = exportData();
    emailBackup(jsonData);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = importData(content);
      if (success) {
        alert(t('importSuccess', language));
        window.location.reload();
      } else {
        alert(t('importError', language));
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (showClearConfirm) {
      clearAllData();
      alert(t('expenseDeleted', language));
      window.location.reload();
    } else {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 4000);
    }
  };

  const handleFactoryReset = () => {
    if (confirm('⚠️ FACTORY RESET\n\nThis will delete ALL data permanently.\nThis cannot be undone. Continue?')) {
      factoryReset();
    }
  };

  return (
    <div className="space-y-5">
      {/* App Mode (Personal / Business) */}
      <div className={`bg-gradient-to-br rounded-2xl p-4 border ${settings.appMode === 'business' ? 'from-violet-50 to-purple-50 border-violet-200' : 'from-blue-50 to-cyan-50 border-blue-200'}`}>
        <div className="flex items-center gap-3 mb-2">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm ${settings.appMode === 'business' ? 'bg-gradient-to-br from-violet-500 to-purple-600' : 'bg-gradient-to-br from-blue-500 to-cyan-500'}`}>
            {settings.appMode === 'business' ? '💼' : '👤'}
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-700">App Mode</h3>
            <p className="text-xs text-gray-500">
              {settings.appMode === 'business' ? 'Full income module enabled' : 'Personal expense tracker'}
            </p>
          </div>
        </div>
        {settings.businessName && (
          <p className="text-sm text-gray-700 mb-2 px-1">📍 {settings.businessName}</p>
        )}
        {onSwitchMode && (
          <button
            onClick={onSwitchMode}
            className="w-full py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Switch to {settings.appMode === 'business' ? 'Personal' : 'Business'} mode
          </button>
        )}
      </div>

      {/* User Name */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm">
            {settings.userName ? settings.userName[0].toUpperCase() : '👤'}
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-700">Your Name</h3>
            <p className="text-xs text-gray-500">Personalize greetings</p>
          </div>
        </div>

        {isEditingName ? (
          <div className="space-y-2">
            <input
              type="text"
              value={editNameValue}
              onChange={(e) => setEditNameValue(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleNameSave}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition-colors"
              >
                {t('save', language)}
              </button>
              <button
                onClick={() => {
                  setIsEditingName(false);
                  setEditNameValue(settings.userName || '');
                }}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                {t('cancel', language)}
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsEditingName(true)}
            className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <div className="text-left">
              <p className="font-medium text-gray-900">
                {settings.userName || 'Add your name'}
              </p>
              <p className="text-xs text-gray-500">
                {settings.userName ? 'Tap to edit' : 'Personalize greetings'}
              </p>
            </div>
            <Edit2 size={16} className="text-gray-400" />
          </button>
        )}
      </div>

      {/* Category Budgets — Manage in More tab */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-[#0F172A] rounded-full flex items-center justify-center text-white shadow-sm">
            <Target size={18} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-700">Category Budgets</h3>
            <p className="text-xs text-gray-500">Manage in More → Sub-budgets</p>
          </div>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          Set monthly limits for each category (Food, Petrol, Tea, etc.). The total of all category budgets becomes your monthly budget automatically.
        </p>
      </div>

      {/* Language */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <Globe size={20} className="text-blue-600" />
          <h3 className="font-semibold text-gray-700">{t('language', language)}</h3>
        </div>
        <button
          onClick={() => setShowLanguageModal(true)}
          className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-sm font-bold text-blue-700">
              {currentLangMeta?.script || '🌍'}
            </div>
            <div className="text-left">
              <p className="font-medium text-gray-900">{currentLangMeta?.nativeName || 'English'}</p>
              <p className="text-sm text-gray-500">{currentLangMeta?.name || 'English'}</p>
            </div>
          </div>
          <Globe size={18} className="text-gray-400" />
        </button>
      </div>

      {/* Currency */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-xl">💰</span>
          <h3 className="font-semibold text-gray-700">{t('currency', language)}</h3>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(Object.values(CURRENCIES) as CurrencyInfo[]).slice(0, 6).map((curr) => {
            const isActive = settings.currency === curr.code;
            return (
              <button
                key={curr.code}
                onClick={() => handleCurrencyChange(curr.code)}
                className={`flex flex-col items-center p-2.5 rounded-xl border-2 transition-all ${
                  isActive
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-100 hover:border-gray-200 bg-white'
                }`}
              >
                <span className="text-lg font-bold mb-0.5">{curr.symbol}</span>
                <span className="text-[10px] font-medium text-gray-700">{curr.code}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Theme */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          {settings.theme === 'light' ? (
            <Sun size={20} className="text-yellow-600" />
          ) : (
            <Moon size={20} className="text-purple-600" />
          )}
          <h3 className="font-semibold text-gray-700">{t('theme', language)}</h3>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleThemeChange('light')}
            className={`flex-1 px-4 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
              settings.theme === 'light'
                ? 'bg-yellow-500 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Sun size={16} />
            {t('light', language)}
          </button>
          <button
            onClick={() => handleThemeChange('dark')}
            className={`flex-1 px-4 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
              settings.theme === 'dark'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Moon size={16} />
            {t('dark', language)}
          </button>
        </div>
      </div>

      {/* Privacy */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-2">
          <Shield size={20} className="text-green-700" />
          <h3 className="font-semibold text-green-900">{t('privacy', language)}</h3>
        </div>
        <p className="text-sm text-green-800 leading-relaxed">{t('privacyNote', language)}</p>
      </div>

      {/* Data Management */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <Database size={20} className="text-gray-700" />
          <h3 className="font-semibold text-gray-700">{t('dataManagement', language)}</h3>
        </div>

        <div className="space-y-2">
          {/* Migrate from other apps */}
          <button
            onClick={() => setShowMigrationWizard(true)}
            className="w-full flex items-center gap-3 p-3 bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200 rounded-xl hover:from-violet-100 hover:to-purple-100 transition-colors text-left"
          >
            <Wand2 size={18} className="text-violet-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Migrate from another app</p>
              <p className="text-xs text-gray-500">Import from Money Manager, Walnut, CSV</p>
            </div>
          </button>

          {/* Download backup */}
          <button
            onClick={handleDownloadBackup}
            className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-left"
          >
            <Download size={18} className="text-blue-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{t('downloadBackup', language)}</p>
              <p className="text-xs text-gray-500">Save JSON backup file to your device</p>
            </div>
          </button>

          {/* Share via WhatsApp */}
          <button
            onClick={handleWhatsAppBackup}
            className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-left"
          >
            <MessageCircle size={18} className="text-green-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Share backup via WhatsApp</p>
              <p className="text-xs text-gray-500">Send JSON file to yourself or friends</p>
            </div>
          </button>

          {/* Email backup */}
          <button
            onClick={handleEmailBackup}
            className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-left"
          >
            <Mail size={18} className="text-purple-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Email backup</p>
              <p className="text-xs text-gray-500">Send JSON file via email client</p>
            </div>
          </button>

          {/* Import (upload) JSON backup */}
          <label className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
            <Upload size={18} className="text-orange-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{t('importBackup', language)}</p>
              <p className="text-xs text-gray-500">Restore from a Quick Expense <span className="font-semibold">.json</span> backup file</p>
            </div>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <Trash2 size={20} className="text-red-600" />
          <h3 className="font-semibold text-red-900">Danger Zone</h3>
        </div>

        <button
          onClick={handleClearData}
          className={`w-full mb-2 px-4 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
            showClearConfirm
              ? 'bg-red-600 text-white'
              : 'bg-white border border-red-200 text-red-700 hover:bg-red-100'
          }`}
        >
          <Trash2 size={16} />
          {showClearConfirm ? t('confirm', language) + '!' : t('clearData', language)}
        </button>

        <button
          onClick={handleFactoryReset}
          className="w-full px-4 py-2.5 bg-white border border-red-300 text-red-700 rounded-xl font-medium hover:bg-red-100 transition-colors flex items-center justify-center gap-2 text-sm"
        >
          <RefreshCw size={14} />
          Factory Reset
        </button>
      </div>

      <p className="text-center text-xs text-gray-400 pt-2">
        Quick Expense v1.0.0
        <br />
        Made with ❤️ in India
      </p>

      {showLanguageModal && (
        <LanguagePicker
          currentCode={settings.language}
          onSelect={handleLanguageChange}
          onClose={() => setShowLanguageModal(false)}
        />
      )}

      {showMigrationWizard && (
        <DataMigrationWizard
          onComplete={() => {
            setShowMigrationWizard(false);
            window.location.reload();
          }}
          onCancel={() => setShowMigrationWizard(false)}
          language={language}
          settings={settings}
        />
      )}
    </div>
  );
}
