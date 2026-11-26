import { DollarSign, Menu, Terminal } from 'lucide-react';
import type { LabDefinition } from '../types/lab';

interface TopBarProps {
  lab: LabDefinition;
  progressPercent: number;
  onToggleSidebar: () => void;
}

export function TopBar({ lab, progressPercent, onToggleSidebar }: TopBarProps) {
  const isFree = lab.totalCostUsd === 0;

  return (
    <header className="sticky top-0 z-40 border-b border-[#263241] bg-[#0f1b2a]">
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Abrir menú de módulos"
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#263241] bg-[#161e2d] text-[#d5dbdb] hover:border-[#539fe5] hover:text-white lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[#ff9900]/15 text-[#ff9900]">
              <Terminal className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-white">AWS SAA-C03 Labs</div>
              <div className="hidden truncate text-[11px] text-[#a9b4c2] sm:block">
                Módulo {lab.moduleNumber} · {lab.labNumber}: {lab.title}
              </div>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span
            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium ${
              isFree
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
            }`}
          >
            <DollarSign className="h-3.5 w-3.5" />
            <span>USD {lab.totalCostUsd.toFixed(2)}</span>
          </span>

          <div className="hidden items-center gap-2 rounded border border-[#263241] bg-[#161e2d] px-2.5 py-1 text-xs text-[#d5dbdb] sm:flex">
            <span className="text-[#a9b4c2]">Progreso</span>
            <span className="font-semibold text-[#ff9900]">{progressPercent}%</span>
          </div>
        </div>
      </div>
    </header>
  );
}
