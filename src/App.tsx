import React, { useState, useEffect } from 'react';
import { 
  SessionConfig, 
  SessionRecord, 
  UserSettings 
} from './types';
import { StorageService } from './core/storage/db';
import { initializeGenerators } from './core/generators';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { DashboardView } from './features/dashboard/DashboardView';
import { CategoryHubView } from './features/categories/CategoryHubView';
import { MixedPracticeView } from './features/mixed/MixedPracticeView';
import { PracticeView } from './features/practice/PracticeView';
import { ResultsView } from './features/results/ResultsView';
import { AnalyticsView } from './features/analytics/AnalyticsView';
import { SettingsView } from './features/settings/SettingsView';
import { MemoryVaultView } from './features/memory/MemoryVaultView';
import { TrigonometryView } from './features/trigonometry/TrigonometryView';
import { CalculusView } from './features/calculus/CalculusView';

// Ensure all mathematical generators are registered
initializeGenerators();

export type AppView = 
  | 'dashboard' 
  | 'categories' 
  | 'mixed' 
  | 'memory'
  | 'trigonometry'
  | 'calculus'
  | 'practice' 
  | 'results' 
  | 'analytics' 
  | 'settings';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [activeSessionConfig, setActiveSessionConfig] = useState<SessionConfig | null>(null);
  const [lastCompletedSession, setLastCompletedSession] = useState<SessionRecord | null>(null);

  // Settings & Zen Mode
  const [settings, setSettings] = useState<UserSettings>(StorageService.getSettings());
  const [zenMode, setZenMode] = useState<boolean>(settings.zenModeDefault);
  const [dailyCount, setDailyCount] = useState<number>(StorageService.getDailyCount());

  useEffect(() => {
    // Refresh daily count on mount
    setDailyCount(StorageService.getDailyCount());
  }, [currentView]);

  const handleStartSession = (config: SessionConfig) => {
    setActiveSessionConfig(config);
    setCurrentView('practice');
  };

  const handleSessionComplete = (record: SessionRecord) => {
    StorageService.saveSession(record);
    setLastCompletedSession(record);
    setDailyCount(StorageService.getDailyCount());
    setCurrentView('results');
  };

  const handleAbortSession = () => {
    setActiveSessionConfig(null);
    setCurrentView('dashboard');
  };

  const handleInspectSession = (record: SessionRecord) => {
    setLastCompletedSession(record);
    setCurrentView('results');
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-base text-slate-100 font-sans selection:bg-cyan-500/25 selection:text-cyan-200">
      {/* Header is shown on non-practice views, or always if zenMode is false */}
      {currentView !== 'practice' && (
        <Header
          currentView={currentView}
          onNavigate={(v) => setCurrentView(v)}
          zenMode={zenMode}
          onToggleZen={() => setZenMode((prev) => !prev)}
          dailyCount={dailyCount}
          dailyGoal={settings.dailyGoalQuestions}
        />
      )}

      {/* Main View Router */}
      <main className="flex-1 flex flex-col">
        {currentView === 'dashboard' && (
          <DashboardView
            onStartSession={handleStartSession}
            onNavigate={(v) => setCurrentView(v)}
            onInspectSession={handleInspectSession}
          />
        )}

        {currentView === 'categories' && (
          <CategoryHubView
            onStartSession={handleStartSession}
            onOpenMixed={() => setCurrentView('mixed')}
          />
        )}

        {currentView === 'mixed' && (
          <MixedPracticeView onStartSession={handleStartSession} />
        )}

        {currentView === 'memory' && (
          <MemoryVaultView onStartSession={handleStartSession} />
        )}

        {currentView === 'trigonometry' && (
          <TrigonometryView />
        )}

        {currentView === 'calculus' && (
          <CalculusView />
        )}

        {currentView === 'practice' && activeSessionConfig && (
          <PracticeView
            config={activeSessionConfig}
            zenMode={zenMode}
            onToggleZen={() => setZenMode((prev) => !prev)}
            onSessionComplete={handleSessionComplete}
            onAbortSession={handleAbortSession}
          />
        )}

        {currentView === 'results' && lastCompletedSession && (
          <ResultsView
            session={lastCompletedSession}
            onPlayAgain={() => handleStartSession(lastCompletedSession.config)}
            onDrillMistakes={(mistakeConfig) => handleStartSession(mistakeConfig)}
            onChangeSettings={() =>
              setCurrentView(lastCompletedSession.config.categoryId === 'mixed' ? 'mixed' : 'dashboard')
            }
            onGoDashboard={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'analytics' && (
          <AnalyticsView onInspectSession={handleInspectSession} />
        )}

        {currentView === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={setSettings}
            onClearData={() => {
              setDailyCount(0);
              setLastCompletedSession(null);
            }}
          />
        )}
      </main>

      {/* Footer (hidden during active practice) */}
      {currentView !== 'practice' && <Footer />}
    </div>
  );
};

export default App;
