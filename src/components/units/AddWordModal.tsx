import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TactileButton } from '../ui/TactileButton';

interface AddWordModalProps {
  onClose: () => void;
}

export function AddWordModal({ onClose }: AddWordModalProps) {
  const { addCustomWord } = useApp();
  const [es, setEs] = useState('');
  const [en, setEn] = useState('');
  const [tr, setTr] = useState('');
  const [exampleEs, setExampleEs] = useState('');
  const [exampleEn, setExampleEn] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!es.trim() || !en.trim()) return;
    const lower = es.trim().toLowerCase();
    const gender =
      lower.startsWith('el ') || lower.startsWith('un ')
        ? 'm'
        : lower.startsWith('la ') || lower.startsWith('una ')
        ? 'f'
        : undefined;

    addCustomWord({
      es: es.trim(),
      en: en.trim(),
      tr: tr.trim() || en.trim(),
      pos: gender ? 'noun' : 'other',
      gender,
      exampleEs: exampleEs.trim() || `${es.trim()}.`,
      exampleEn: exampleEn.trim() || en.trim(),
      exampleTr: tr.trim() || en.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
      <div className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-4 animate-slide-up">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black">Yeni Kelime Ekle</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            value={es}
            onChange={(e) => setEs(e.target.value)}
            placeholder="İspanyolca (ör. la biblioteca)"
            className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-[var(--bg-app)] border-2 border-[var(--border-subtle)] focus:border-[#1CB0F6] outline-none text-sm font-bold"
          />
          <input
            required
            value={en}
            onChange={(e) => setEn(e.target.value)}
            placeholder="İngilizce (ör. the library)"
            className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-[var(--bg-app)] border-2 border-[var(--border-subtle)] focus:border-[#1CB0F6] outline-none text-sm font-bold"
          />
          <input
            value={tr}
            onChange={(e) => setTr(e.target.value)}
            placeholder="Türkçe ipucu (opsiyonel, ör. kütüphane)"
            className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-[var(--bg-app)] border-2 border-[var(--border-subtle)] focus:border-[#1CB0F6] outline-none text-sm font-bold"
          />
          <input
            value={exampleEs}
            onChange={(e) => setExampleEs(e.target.value)}
            placeholder="Örnek İspanyolca cümle (opsiyonel)"
            className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-[var(--bg-app)] border-2 border-[var(--border-subtle)] focus:border-[#1CB0F6] outline-none text-sm font-bold"
          />
          <input
            value={exampleEn}
            onChange={(e) => setExampleEn(e.target.value)}
            placeholder="Örnek cümle çevirisi (opsiyonel)"
            className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-[var(--bg-app)] border-2 border-[var(--border-subtle)] focus:border-[#1CB0F6] outline-none text-sm font-bold"
          />

          <TactileButton type="submit" variant="green" fullWidth>
            KELİMEYİ KAYDET
          </TactileButton>
        </form>
      </div>
    </div>
  );
}
