import { useState } from 'react';
import { Download, Moon, Sun, Upload, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TactileButton } from '../ui/TactileButton';

export function SettingsPanel() {
  const { state, updateSettings, exportBackup, importBackup, resetAllProgress } = useApp();
  const [backupMsg, setBackupMsg] = useState<string | null>(null);

  const handleDownload = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duo-espanol-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Yedek dosyası indirildi.');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importBackup(String(reader.result ?? ''));
      setBackupMsg(ok ? 'Yedek başarıyla geri yüklendi!' : 'Geçersiz yedek dosyası.');
    };
    reader.readAsText(file);
  };

  const ToggleRow = ({
    label,
    desc,
    checked,
    onToggle,
  }: {
    label: string;
    desc: string;
    checked: boolean;
    onToggle: () => void;
  }) => (
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-left cursor-pointer"
    >
      <div>
        <div className="font-extrabold text-sm">{label}</div>
        <div className="text-xs font-bold text-[var(--text-secondary)]">{desc}</div>
      </div>
      <div
        className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
          checked ? 'bg-[#58CC02]' : 'bg-[var(--bg-elevated)]'
        }`}
      >
        <div
          className={`w-5 h-5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
    </button>
  );

  return (
    <div className="space-y-3">
      {/* Theme */}
      <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-between">
        <div>
          <div className="font-extrabold text-sm">Görünüm Teması</div>
          <div className="text-xs font-bold text-[var(--text-secondary)]">
            Koyu (Duolingo tarzı) veya Açık
          </div>
        </div>
        <div className="inline-flex rounded-xl bg-[var(--bg-elevated)] p-1 gap-1">
          <button
            type="button"
            onClick={() => updateSettings({ theme: 'dark' })}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${
              state.settings.theme === 'dark'
                ? 'bg-[#1CB0F6] text-[#131F24]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Moon size={14} /> Koyu
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ theme: 'light' })}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${
              state.settings.theme === 'light'
                ? 'bg-[#1CB0F6] text-[#131F24]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Sun size={14} /> Açık
          </button>
        </div>
      </div>

      {/* Accent */}
      <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-between">
        <div>
          <div className="font-extrabold text-sm">İspanyolca Aksan</div>
          <div className="text-xs font-bold text-[var(--text-secondary)]">
            Seslendirme ve mikrofon dili
          </div>
        </div>
        <div className="inline-flex rounded-xl bg-[var(--bg-elevated)] p-1 gap-1">
          {(['es-ES', 'es-MX'] as const).map((acc) => (
            <button
              key={acc}
              type="button"
              onClick={() => updateSettings({ accent: acc })}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                state.settings.accent === acc
                  ? 'bg-[#58CC02] text-[#131F24]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {acc === 'es-ES' ? '🇪🇸 İspanya' : '🇲🇽 Latin'}
            </button>
          ))}
        </div>
      </div>

      {/* Daily Goal */}
      <div className="p-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-between gap-2">
        <div>
          <div className="font-bold text-sm">Günlük Hedef</div>
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Günde kaç kelime/soru tekrar etmeli?
          </div>
        </div>
        <div className="inline-flex rounded-xl bg-[var(--bg-elevated)] p-1 gap-1">
          {[10, 15, 20, 30].map((goal) => (
            <button
              key={goal}
              type="button"
              onClick={() => updateSettings({ dailyGoal: goal })}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                state.settings.dailyGoal === goal
                  ? 'bg-[#58CC02] text-[#131F24]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {goal}
            </button>
          ))}
        </div>
      </div>

      <ToggleRow
        label="Türkçe İpuçları"
        desc="İngilizce çevirinin altında küçük Türkçe anlam göster"
        checked={state.settings.showTurkishHints}
        onToggle={() =>
          updateSettings({ showTurkishHints: !state.settings.showTurkishHints })
        }
      />

      <ToggleRow
        label="Ses Efektleri"
        desc="Doğru, yanlış ve kart çevirme sesleri"
        checked={state.settings.soundEffects}
        onToggle={() => updateSettings({ soundEffects: !state.settings.soundEffects })}
      />

      <ToggleRow
        label="Mikrofonlu Konuşma Soruları"
        desc="Pratik seanslarına sesli telaffuz soruları ekle"
        checked={state.settings.micEnabled}
        onToggle={() => updateSettings({ micEnabled: !state.settings.micEnabled })}
      />

      {/* Backup / Restore */}
      <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3">
        <div className="font-extrabold text-sm">İlerleme Yedeği (Cihaz Aktarımı)</div>
        <div className="grid grid-cols-2 gap-2.5">
          <TactileButton variant="blue" size="sm" onClick={handleDownload}>
            <Download size={15} /> Yedek İndir
          </TactileButton>
          <label className="min-h-[40px] px-3.5 py-2 text-sm rounded-xl inline-flex items-center justify-center gap-2 font-extrabold bg-[var(--bg-elevated)] hover:bg-[var(--border-subtle)] border-2 border-[var(--border-subtle)] border-b-4 cursor-pointer">
            <Upload size={15} /> Yedek Yükle
            <input
              type="file"
              accept="application/json"
              onChange={handleFileImport}
              className="hidden"
            />
          </label>
        </div>
        {backupMsg && <p className="text-xs font-extrabold text-[#58CC02]">{backupMsg}</p>}
      </div>

      <button
        type="button"
        onClick={() => {
          if (window.confirm('Tüm SRS ilerlemeni ve serini sıfırlamak istediğine emin misin?')) {
            resetAllProgress();
            setBackupMsg('İlerleme sıfırlandı.');
          }
        }}
        className="w-full py-2.5 text-xs font-extrabold text-[#FF4B4B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <RotateCcw size={14} /> İlerlemeyi Sıfırla
      </button>
    </div>
  );
}
