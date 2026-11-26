import { CheckCircle2, Lock, X } from 'lucide-react';
import type { ModuleCatalogEntry } from '../types/lab';

interface LabSidebarProps {
  modules: ModuleCatalogEntry[];
  activeLabId: string;
  onSelectLab: (labId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function LabSidebar({
  modules,
  activeLabId,
  onSelectLab,
  mobileOpen,
  onCloseMobile,
}: LabSidebarProps) {
  const content = (
    <div className="flex h-full flex-col bg-[#111821]">
      <div className="flex items-center justify-between border-b border-[#263241] px-4 py-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#a9b4c2]">
            Ruta SAA-C03
          </h2>
          <p className="mt-0.5 text-[11px] text-[#7f8c9b]">Orden estricto por módulos</p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="rounded p-1 text-[#a9b4c2] hover:bg-[#1c2638] hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
        {modules.map((mod) => (
          <div key={mod.moduleNumber}>
            <div className="px-2 pb-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#ff9900]">
                Módulo {mod.moduleNumber}
              </div>
              <div className="text-xs font-medium text-white">{mod.title}</div>
            </div>

            <div className="space-y-1">
              {mod.labs.map((entry) => {
                const isActive = entry.id === activeLabId;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    disabled={!entry.ready}
                    onClick={() => {
                      if (entry.ready) {
                        onSelectLab(entry.id);
                        onCloseMobile();
                      }
                    }}
                    className={`flex w-full items-start gap-2 rounded border px-2.5 py-2 text-left transition-colors ${
                      isActive
                        ? 'border-[#ff9900]/50 bg-[#1c2638] text-white'
                        : entry.ready
                          ? 'border-transparent text-[#d5dbdb] hover:border-[#263241] hover:bg-[#161e2d]'
                          : 'cursor-not-allowed border-transparent text-[#6f7c8c] opacity-70'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {entry.ready ? (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 ${
                            isActive ? 'text-[#ff9900]' : 'text-emerald-400'
                          }`}
                        />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-[#5b6775]" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium leading-snug">
                        {entry.labNumber}: {entry.title}
                      </span>
                      <span className="mt-1 flex items-center justify-between text-[11px] text-[#8d99a7]">
                        <span>{entry.costLabel}</span>
                        {!entry.ready && <span>Próximamente</span>}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-76 shrink-0 border-r border-[#263241] lg:block">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-80 max-w-[85vw] border-r border-[#263241]">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
