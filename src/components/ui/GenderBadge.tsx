import type { PartOfSpeech } from '../../types/vocab';

interface GenderBadgeProps {
  gender?: 'm' | 'f';
  pos?: PartOfSpeech;
  wordEs?: string;
}

const POS_LABELS: Record<PartOfSpeech, string> = {
  noun: 'İsim',
  verb: 'Fiil',
  adj: 'Sıfat',
  phrase: 'İfade',
  other: 'Kelime',
};

export function GenderBadge({ gender, pos, wordEs }: GenderBadgeProps) {
  const feminineWithEl =
    gender === 'f' && Boolean(wordEs?.trim().toLowerCase().startsWith('el '));

  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap">
      {gender === 'm' && (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#1CB0F6]/15 text-[#1CB0F6] border border-[#1CB0F6]/30">
          el · eril
        </span>
      )}
      {gender === 'f' && (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#FF6B8B]/15 text-[#FF6B8B] border border-[#FF6B8B]/30">
          {feminineWithEl ? 'dişil (vurgulu a → el)' : 'la · dişil'}
        </span>
      )}
      {pos && (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
          {POS_LABELS[pos]}
        </span>
      )}
    </div>
  );
}
