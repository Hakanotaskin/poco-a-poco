import { Layers, Sparkles, BookOpen } from 'lucide-react';

export type AppTab = 'cards' | 'practice' | 'units';

interface BottomNavProps {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
  weakCount: number;
}

export function BottomNav({ activeTab, onChange, weakCount }: BottomNavProps) {
  const items: Array<{ id: AppTab; label: string; icon: typeof Layers; badge?: number }> = [
    { id: 'cards', label: 'Kartlar', icon: Layers },
    { id: 'practice', label: 'Pratik', icon: Sparkles, badge: weakCount > 0 ? weakCount : undefined },
    { id: 'units', label: 'Üniteler', icon: BookOpen },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-card)]/95 backdrop-blur-md border-t-2 border-[var(--border-subtle)] pb-safe">
      <div className="max-w-lg mx-auto grid grid-cols-3 gap-2 px-3 pt-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 py-2 rounded-2xl font-extrabold text-xs transition-all cursor-pointer ${
                active
                  ? 'bg-[#1CB0F6]/15 text-[#1CB0F6] border-2 border-[#1CB0F6]/40'
                  : 'text-[var(--text-secondary)] border-2 border-transparent hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2.6 : 2.1} />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="absolute top-1.5 right-5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF4B4B] text-white text-[10px] font-black flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
