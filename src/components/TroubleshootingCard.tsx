import { useState } from 'react';
import { ChevronDown, ChevronRight, Lightbulb, Wrench } from 'lucide-react';
import type { TroubleshootingChallenge } from '../types/lab';

interface TroubleshootingCardProps {
  challenge: TroubleshootingChallenge;
}

export function TroubleshootingCard({ challenge }: TroubleshootingCardProps) {
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [showSolution, setShowSolution] = useState(false);

  const toggleHint = (index: number) => {
    setOpenHints((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <section className="rounded-md border border-[#263241] bg-[#161e2d] p-5">
      <div className="flex items-center gap-2">
        <Wrench className="h-4 w-4 text-[#ff9900]" />
        <h3 className="text-base font-semibold text-white">Mini-Reto de Troubleshooting</h3>
      </div>

      <div className="mt-3 space-y-2 text-sm text-[#d5dbdb]">
        <p>
          <span className="font-semibold text-white">Escenario: </span>
          {challenge.scenario}
        </p>
        <p>
          <span className="font-semibold text-white">Tu tarea: </span>
          {challenge.task}
        </p>
      </div>

      <div className="mt-4 space-y-2">
        {challenge.hints.map((hint, index) => {
          const isOpen = Boolean(openHints[index]);
          return (
            <div key={hint.title} className="rounded border border-[#263241] bg-[#0f1419]">
              <button
                type="button"
                onClick={() => toggleHint(index)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-[#539fe5] hover:bg-[#161e2d]"
              >
                <span className="flex items-center gap-2">
                  <Lightbulb className="h-3.5 w-3.5 text-[#ff9900]" />
                  <span>{hint.title}</span>
                </span>
                {isOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
              {isOpen && (
                <div className="border-t border-[#263241] px-3.5 py-2.5 text-xs leading-relaxed text-[#d5dbdb]">
                  {hint.content}
                </div>
              )}
            </div>
          );
        })}

        <div className="rounded border border-[#263241] bg-[#0f1419]">
          <button
            type="button"
            onClick={() => setShowSolution((prev) => !prev)}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-emerald-300 hover:bg-[#161e2d]"
          >
            <span>Ver solución explicada</span>
            {showSolution ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
          {showSolution && (
            <div className="border-t border-[#263241] px-3.5 py-2.5 text-xs leading-relaxed text-[#d5dbdb]">
              {challenge.solution}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
