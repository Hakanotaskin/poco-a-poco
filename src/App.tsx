import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopBar } from './components/layout/TopBar';
import { BottomNav, type AppTab } from './components/layout/BottomNav';

function AppContent() {
  const [activeTab, setActiveTab] = useState<AppTab>('cards');
  const { weakWords } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      <TopBar />
      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-4 pb-28">
        {activeTab === 'cards' && (
          <div className="text-center py-12 text-[var(--text-secondary)] font-bold">
            Kartlar yükleniyor...
          </div>
        )}
        {activeTab === 'practice' && (
          <div className="text-center py-12 text-[var(--text-secondary)] font-bold">
            Pratik yükleniyor...
          </div>
        )}
        {activeTab === 'units' && (
          <div className="text-center py-12 text-[var(--text-secondary)] font-bold">
            Üniteler yükleniyor...
          </div>
        )}
      </main>
      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        weakCount={weakWords.length}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
