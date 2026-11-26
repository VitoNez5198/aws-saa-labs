import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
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

  const renderInput = (variable: LabVariable) => {
    const val = values[variable.key] ?? '';
    return (
      <div key={variable.key} className="space-y-1">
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
            className="w-full rounded border border-[#2d3b4d] bg-[#0f1419] px-2.5 py-1.5 pr-7 font-mono text-xs text-white placeholder-[#596675] focus:border-[#539fe5] focus:outline-none"
          />
          {val && (
            <button
              type="button"
              onClick={() => onChange(variable.key, '')}
              aria-label={`Limpiar ${variable.label}`}
              className="absolute right-2 text-[#7f8c9b] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <p className="text-[11px] text-[#8d99a7]">{variable.helper}</p>
      </div>
    );
  };

  return (
    <section className="rounded-md border border-[#263241] bg-[#161e2d] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263241] pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#ff9900]" />
          <div>
            <h3 className="text-sm font-semibold text-white">
              Variables del laboratorio (se actualizan en todos los comandos)
            </h3>
            <p className="text-xs text-[#a9b4c2]">
              Pega aquí tus IDs o ARNs reales; se guardan localmente en tu navegador.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded border border-[#2d3b4d] bg-[#0f1419] px-2.5 py-1 text-xs text-[#d5dbdb] hover:border-[#539fe5] hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Restablecer</span>
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {configVars.length > 0 && (
          <div>
            <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#a9b4c2]">
              Configuración base
            </h4>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {configVars.map(renderInput)}
            </div>
          </div>
        )}

        {capturedVars.length > 0 && (
          <div>
            <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#539fe5]">
              Valores capturados durante la ejecución
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">{capturedVars.map(renderInput)}</div>
          </div>
        )}
      </div>
    </section>
  );
}
