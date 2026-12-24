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
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-card)]/92 backdrop-blur-md border-t border-[var(--border-subtle)] pb-safe">
      <div className="max-w-md mx-auto grid grid-cols-3 px-2 pt-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl font-bold text-[11px] transition-colors cursor-pointer ${
                active
                  ? 'text-[#1CB0F6]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors ${
                  active ? 'bg-[#1CB0F6]/15' : 'bg-transparent'
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
              </div>
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="absolute top-1 right-6 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FF4B4B] text-white text-[10px] font-bold flex items-center justify-center">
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
