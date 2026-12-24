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
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInsert(ch)}
          className="min-w-[40px] min-h-[42px] px-2.5 rounded-xl font-bold text-[15px] bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] active:scale-95 transition-all cursor-pointer disabled:opacity-40"
        >
          {ch}
        </button>
      ))}
    </div>
  );
}
