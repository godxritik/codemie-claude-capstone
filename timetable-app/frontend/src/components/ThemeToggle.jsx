import { Moon, Sun } from 'lucide-react';
import GlassCard from './ui/GlassCard.jsx';

// Icon + text toggle (TIME-30). The name stays "Dark theme"; aria-pressed carries the state.
export default function ThemeToggle({ theme, onToggle }) {
  const pressed = theme === 'dark';
  const Icon = pressed ? Moon : Sun;
  return (
    <GlassCard as="div" className="flex p-1">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={pressed}
        className={`flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-all duration-150
          hover:scale-[1.03] motion-reduce:hover:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400
          ${pressed ? 'bg-brand-500 text-[#1c2127] shadow-md shadow-brand-500/30' : 'text-slate-300 hover:bg-white/10'}`}
      >
        <Icon size={15} aria-hidden="true" /> Dark theme
      </button>
    </GlassCard>
  );
}
