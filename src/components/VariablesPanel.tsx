import { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import type { LabVariable } from '../types/lab';

interface VariablesPanelProps {
  variables: LabVariable[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onReset: () => void;
}

export function VariablesPanel({
  variables,
  values,
  onChange,
  onReset,
}: VariablesPanelProps) {
  const configVars = variables.filter((v) => v.group === 'config');
  const capturedVars = variables.filter((v) => v.group === 'captured');
  const hasEmptyConfig = configVars.some((v) => !(values[v.key] ?? '').trim());
  const [expanded, setExpanded] = useState(hasEmptyConfig);
  const missingCount = variables.filter((v) => !(values[v.key] ?? '').trim()).length;

  const renderInput = (variable: LabVariable) => {
    const val = values[variable.key] ?? '';
    return (
      <div key={variable.key} className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`var-${variable.key}`}
            className="text-xs font-medium text-[#d5dbdb]"
          >
            {variable.label}
          </label>
          <code className="text-[11px] text-[#7f8c9b]">{`{{${variable.key}}}`}</code>
        </div>

        <div className="relative flex items-center">
          <input
            id={`var-${variable.key}`}
            type="text"
            value={val}
            onChange={(e) => onChange(variable.key, e.target.value)}
            placeholder={variable.placeholder}
            className="w-full rounded border border-[#2d3b4d] bg-[#0f1419] px-3 py-2 pr-8 font-mono text-xs text-white placeholder-[#596675] focus:border-[#539fe5] focus:outline-none"
          />
          {val && (
            <button
              type="button"
              onClick={() => onChange(variable.key, '')}
              aria-label={`Limpiar ${variable.label}`}
              className="absolute right-2.5 text-[#7f8c9b] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <p className="text-[11px] leading-relaxed text-[#8d99a7]">{variable.helper}</p>
      </div>
    );
  };

  return (
    <section className="rounded-lg border border-[#263241] bg-[#161e2d] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
        >
          <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-[#ff9900]" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-white">Variables del laboratorio</h3>
              {missingCount > 0 && (
                <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                  {missingCount} pendientes por capturar
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#a9b4c2]">
              Se sincronizan automáticamente con los inputs de cada paso y con los comandos.
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded border border-[#2d3b4d] bg-[#0f1419] px-2.5 py-1.5 text-xs text-[#d5dbdb] hover:border-[#539fe5] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restablecer</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded border border-[#2d3b4d] bg-[#0f1419] px-2.5 py-1.5 text-xs text-[#d5dbdb] hover:border-[#539fe5] hover:text-white"
          >
            {expanded ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Ocultar</span>
              </>
            ) : (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <span>Mostrar</span>
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-5 space-y-5 border-t border-[#263241] pt-5">
          {configVars.length > 0 && (
            <div>
              <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#a9b4c2]">
                Configuración base
              </h4>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {configVars.map(renderInput)}
              </div>
            </div>
          )}

          {capturedVars.length > 0 && (
            <div>
              <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#539fe5]">
                Valores capturados durante la ejecución
              </h4>
              <div className="grid gap-4 sm:grid-cols-2">{capturedVars.map(renderInput)}</div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
