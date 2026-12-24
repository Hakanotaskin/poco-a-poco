import type { PartOfSpeech } from '../../types/vocab';

interface GenderBadgeProps {
  gender?: 'm' | 'f';
  pos?: PartOfSpeech;
  wordEs?: string;
}

const POS_LABELS: Record<PartOfSpeech, string> = {
  noun: 'Noun',
  verb: 'Verb',
  adj: 'Adj',
  phrase: 'Phrase',
  other: 'Word',
};

export function GenderBadge({ gender, pos, wordEs }: GenderBadgeProps) {
  const feminineWithEl =
    gender === 'f' && Boolean(wordEs?.trim().toLowerCase().startsWith('el '));

  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap">
      {gender === 'm' && (
        <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-[#1CB0F6]/12 text-[#1CB0F6] border border-[#1CB0F6]/25">
          el · masc
        </span>
      )}
      {gender === 'f' && (
        <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-[#FF6B8B]/12 text-[#FF6B8B] border border-[#FF6B8B]/25">
          {feminineWithEl ? 'fem (stressed a → el)' : 'la · fem'}
        </span>
      )}
      {pos && (
        <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
          {POS_LABELS[pos]}
        </span>
      )}
    </div>
  );
}
