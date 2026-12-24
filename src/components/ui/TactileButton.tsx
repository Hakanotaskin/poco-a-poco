import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type TactileVariant =
  | 'green'
  | 'blue'
  | 'amber'
  | 'red'
  | 'purple'
  | 'surface'
  | 'ghost';

interface TactileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TactileVariant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<TactileVariant, string> = {
  green:
    'bg-[#58CC02] hover:bg-[#61DA04] text-[#131F24] border border-[#46A302] border-b-2 shadow-sm active:translate-y-[1px]',
  blue:
    'bg-[#1CB0F6] hover:bg-[#2EC0FF] text-[#131F24] border border-[#1899D6] border-b-2 shadow-sm active:translate-y-[1px]',
  amber:
    'bg-[#FFC800] hover:bg-[#FFD433] text-[#131F24] border border-[#D9A600] border-b-2 shadow-sm active:translate-y-[1px]',
  red:
    'bg-[#FF4B4B] hover:bg-[#FF6060] text-white border border-[#EA2B2B] border-b-2 shadow-sm active:translate-y-[1px]',
  purple:
    'bg-[#CE82FF] hover:bg-[#D796FF] text-[#131F24] border border-[#A55EEA] border-b-2 shadow-sm active:translate-y-[1px]',
  surface:
    'bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] border-b-2 active:translate-y-[1px]',
  ghost:
    'bg-transparent hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-0',
};

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'min-h-[44px] px-3.5 py-2 text-[13px] rounded-xl',
  md: 'min-h-[46px] px-4 py-2.5 text-[14px] rounded-xl',
  lg: 'min-h-[50px] px-5 py-3 text-[15px] rounded-2xl',
};

export function TactileButton({
  variant = 'green',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  children,
  ...rest
}: TactileButtonProps) {
  return (
    <button
      disabled={disabled}
      className={[
        'inline-flex items-center justify-center gap-2 font-bold tracking-[-0.01em] transition-all duration-100 select-none cursor-pointer',
        'disabled:opacity-45 disabled:cursor-not-allowed disabled:active:translate-y-0',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}
