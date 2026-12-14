import React, { useState } from 'react';
import { 
  Settings, 
  Download, 
  Upload, 
  Trash2, 
  AlertTriangle, 
  Shield 
} from 'lucide-react';
import { UserSettings } from '../../types';
import { StorageService } from '../../core/storage/db';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
  onClearData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onClearData,
}) => {
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleToggle = (key: keyof UserSettings) => {
    const updated = { ...settings, [key]: !settings[key] };
    onUpdateSettings(updated);
    StorageService.saveSettings(updated);
  };

  const handleGoalChange = (newGoal: number) => {
    const updated = { ...settings, dailyGoalQuestions: Math.max(10, newGoal) };
    onUpdateSettings(updated);
    StorageService.saveSettings(updated);
  };

  const handleExportJSON = () => {
    const jsonStr = StorageService.exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mental-math-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = StorageService.importDataJSON(content);
      if (res.success) {
        setImportStatus('Backup restored successfully!');
        window.location.reload();
      } else {
        setImportStatus(res.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Page Title */}
      <div className="pb-4 border-b border-border-subtle">
        <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-1">
          Console Configuration
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 flex items-center space-x-2.5">
          <Settings className="w-6 h-6 text-cyan-400" />
          <span>Settings</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Training ergonomics, target quota, and local backup controls.
        </p>
      </div>

      {/* Preferences Section */}
      <div className="bg-bg-surface rounded-2xl border border-border-subtle p-6 space-y-6">
        <h2 className="text-base font-semibold text-slate-100">Training Preferences</h2>

        <div className="space-y-4">
          {/* Auto-submit on correct answer */}
          <div className="flex items-center justify-between pb-4 border-b border-border-subtle/60">
            <div>
              <div className="text-sm font-semibold text-slate-200 flex items-center space-x-1.5">
                <span>Instant Auto-Submit on Correct Answer</span>
                <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-mono">Recommended</span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Automatically advances as soon as the correct number is typed without needing to press Enter.
              </div>
            </div>
            <button
              onClick={() => handleToggle('autoSubmitOnCorrect')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                (settings.autoSubmitOnCorrect ?? true) ? 'bg-cyan-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  (settings.autoSubmitOnCorrect ?? true) ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Zen Mode Default */}
          <div className="flex items-center justify-between pb-4 border-b border-border-subtle/60">
            <div>
              <div className="text-sm font-semibold text-slate-200">Pure Practice (Zen) Mode by Default</div>
              <div className="text-xs text-slate-400 mt-0.5">
                Automatically hides timers, streaks, and peripheral metrics during practice.
              </div>
            </div>
            <button
              onClick={() => handleToggle('zenModeDefault')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.zenModeDefault ? 'bg-cyan-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.zenModeDefault ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Pause on tab blur */}
          <div className="flex items-center justify-between pb-4 border-b border-border-subtle/60">
            <div>
              <div className="text-sm font-semibold text-slate-200">Auto-Pause on Tab Hidden</div>
              <div className="text-xs text-slate-400 mt-0.5">
                Pauses countdown timer when you switch tabs to preserve accurate metrics.
              </div>
            </div>
            <button
              onClick={() => handleToggle('pauseOnTabHidden')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.pauseOnTabHidden ? 'bg-cyan-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.pauseOnTabHidden ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Daily Goal Target */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
            <div>
              <div className="text-sm font-semibold text-slate-200">Daily Question Goal Target</div>
              <div className="text-xs text-slate-400 mt-0.5">
                Number of questions to complete each calendar day.
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {[25, 50, 100, 150].map((count) => (
                <button
                  key={count}
                  onClick={() => handleGoalChange(count)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition ${
                    settings.dailyGoalQuestions === count
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'bg-bg-base border border-border-subtle text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Backup and Data Portability */}
      <div className="bg-bg-surface rounded-2xl border border-border-subtle p-6 space-y-5">
        <h2 className="text-base font-semibold text-slate-100 flex items-center space-x-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>Data Backup & Local Persistence</span>
        </h2>
        <p className="text-xs text-slate-400">
          All your training history, presets, and metrics are stored 100% locally on your machine. You can export a JSON backup at any time.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleExportJSON}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold shadow-md transition"
          >
            <Download className="w-4 h-4" />
            <span>Export Backup (JSON)</span>
          </button>

          <label className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-bg-base border border-border-subtle hover:border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition">
            <Upload className="w-4 h-4 text-slate-400" />
            <span>Import Backup (JSON)</span>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={() => setConfirmClearOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-rose-950/20 border border-rose-500/30 hover:border-rose-500/60 text-rose-300 text-xs font-semibold transition ml-auto"
          >
            <Trash2 className="w-4 h-4 text-rose-400" />
            <span>Clear Session History</span>
          </button>
        </div>

        {importStatus && (
          <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/40 text-xs font-mono text-cyan-300">
            {importStatus}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmClearOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm bg-bg-surface border border-border-subtle rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="text-lg font-semibold text-slate-100">Clear All Practice History?</h3>
            <p className="text-xs text-slate-400">
              This will permanently delete all recorded session records from your browser. Custom presets will be kept.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setConfirmClearOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-400 text-xs hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  StorageService.clearSessions();
                  onClearData();
                  setConfirmClearOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
              >
                Yes, Clear Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
