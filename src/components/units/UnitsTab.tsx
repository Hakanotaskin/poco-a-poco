import { useState } from 'react';
import { Plus, Upload } from 'lucide-react';
import { UnitList } from './UnitList';
import { WordDictionary } from './WordDictionary';
import { SettingsPanel } from './SettingsPanel';
import { AddWordModal } from './AddWordModal';
import { ImportWordsModal } from './ImportWordsModal';
import { TactileButton } from '../ui/TactileButton';

type SubView = 'units' | 'dictionary' | 'settings';

export function UnitsTab() {
  const [subView, setSubView] = useState<SubView>('units');
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);

  return (
    <div className="space-y-4">
      {/* Sub-navigation pills */}
      <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
        {[
          { id: 'units' as SubView, label: 'Üniteler' },
          { id: 'dictionary' as SubView, label: 'Sözlük' },
          { id: 'settings' as SubView, label: 'Ayarlar' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubView(item.id)}
            className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              subView === item.id
                ? 'bg-[#1CB0F6] text-[#131F24]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Quick actions for words */}
      {subView !== 'settings' && (
        <div className="grid grid-cols-2 gap-2.5">
          <TactileButton variant="surface" size="sm" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Kelime Ekle
          </TactileButton>
          <TactileButton variant="surface" size="sm" onClick={() => setShowImport(true)}>
            <Upload size={16} /> Duolingo İçe Aktar
          </TactileButton>
        </div>
      )}

      {subView === 'units' && <UnitList />}
      {subView === 'dictionary' && <WordDictionary />}
      {subView === 'settings' && <SettingsPanel />}

      {showAdd && <AddWordModal onClose={() => setShowAdd(false)} />}
      {showImport && <ImportWordsModal onClose={() => setShowImport(false)} />}
    </div>
  );
}
