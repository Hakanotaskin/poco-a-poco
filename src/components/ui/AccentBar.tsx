const SPANISH_CHARS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'];

interface AccentBarProps {
  onInsert: (char: string) => void;
  disabled?: boolean;
}

export function AccentBar({ onInsert, disabled }: AccentBarProps) {
  return (
    <div className="flex items-center justify-center gap-1.5 flex-wrap">
      {SPANISH_CHARS.map((ch) => (
        <button
          key={ch}
          type="button"
          disabled={disabled}
          onClick={() => onInsert(ch)}
          className="min-w-[38px] min-h-[40px] px-2.5 rounded-xl font-extrabold text-base bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border-2 border-[var(--border-subtle)] border-b-4 active:border-b-2 active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-40"
        >
          {ch}
        </button>
      ))}
    </div>
  );
}
