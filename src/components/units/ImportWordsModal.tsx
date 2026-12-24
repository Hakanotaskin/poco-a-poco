import { useState } from 'react';
import { X } from 'lucide-react';
import { importWordsFromText } from '../../lib/storage';
import { useApp } from '../../context/AppContext';
import { TactileButton } from '../ui/TactileButton';

interface ImportWordsModalProps {
  onClose: () => void;
}

export function ImportWordsModal({ onClose }: ImportWordsModalProps) {
  const { importCustomWords } = useApp();
  const [text, setText] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const handleImport = () => {
    const parsed = importWordsFromText(text);
    if (parsed.length === 0) {
      setStatus('Geçerli satır bulunamadı. Biçim: ispanyolca,ingilizce,türkçe,örnek cümle');
      return;
    }
    const added = importCustomWords(parsed);
    setStatus(`${added} yeni kelime eklendi!`);
    setTimeout(onClose, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
      <div className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-4 animate-slide-up">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black">Duolingo / CSV İçe Aktar</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="rounded-2xl bg-[var(--bg-elevated)] p-3 text-xs font-bold text-[var(--text-secondary)] space-y-1">
          <p className="text-[var(--text-primary)] font-extrabold">
            Duolingo’dan veya kendi listenden ekle:
          </p>
          <p>
            Bilgisayarda <code className="text-[#1CB0F6]">duolingo.com/practice-hub/words</code>{' '}
            listeni CSV/JSON olarak kopyalayıp veya satır satır aşağıdaki gibi yapıştır:
          </p>
          <pre className="mt-1.5 p-2 rounded-xl bg-[var(--bg-app)] text-[11px] overflow-x-auto">
{`es,en,tr,exampleEs
aprender,to learn,öğrenmek,Quiero aprender español.
la música,the music,müzik,Escucho música hoy.`}
          </pre>
        </div>

        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="CSV veya JSON verisini buraya yapıştır..."
          className="w-full p-3 rounded-2xl bg-[var(--bg-app)] border-2 border-[var(--border-subtle)] focus:border-[#1CB0F6] outline-none text-xs font-bold"
        />

        {status && <p className="text-xs font-extrabold text-[#58CC02]">{status}</p>}

        <TactileButton variant="blue" fullWidth onClick={handleImport}>
          KELİMELERİ İÇE AKTAR
        </TactileButton>
      </div>
    </div>
  );
}
