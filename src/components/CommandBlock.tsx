import { useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy } from 'lucide-react';
import type { CommandSnippet, LabVariable } from '../types/lab';
import { interpolateTemplate } from '../utils/template';

interface CommandBlockProps {
  snippet: CommandSnippet;
  values: Record<string, string>;
  variables: LabVariable[];
}

const LANG_LABEL: Record<CommandSnippet['language'], string> = {
  powershell: 'PowerShell',
  json: 'JSON',
  bash: 'Bash',
};

export function CommandBlock({ snippet, values, variables }: CommandBlockProps) {
  const [copied, setCopied] = useState(false);
  const { rendered, missingKeys } = interpolateTemplate(snippet.code, values, variables);

  const copyWithTextareaFallback = (text: string): boolean => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  };

  const handleCopy = async () => {
    let ok = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(rendered);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      try {
        ok = copyWithTextareaFallback(rendered);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-3">
      {snippet.explanation && (
        <p className="text-[13px] leading-relaxed text-[#c5d0dc]">{snippet.explanation}</p>
      )}

      <div className="overflow-hidden rounded-lg border border-[#2a3748] bg-[#0a0f14]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222e3d] bg-[#121a24] px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="rounded bg-[#263241] px-2 py-0.5 font-mono text-[11px] font-medium text-[#ff9900]">
              {LANG_LABEL[snippet.language]}
            </span>
            <span className="truncate text-xs font-medium text-[#e2e8f0]">{snippet.title}</span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
              copied
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-[#2d3b4d] bg-[#161e2d] text-[#d5dbdb] hover:border-[#539fe5] hover:text-white'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copiado' : 'Copiar'}</span>
          </button>
        </div>

        <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-[#e6edf3] sm:p-5">
          <code>{rendered}</code>
        </pre>

        {(missingKeys.length > 0 || snippet.note) && (
          <div className="space-y-1.5 border-t border-[#1e2936] bg-[#0f161f] px-4 py-2.5 text-xs">
            {missingKeys.length > 0 && (
              <div className="flex items-center gap-2 text-amber-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>Falta completar: {missingKeys.join(', ')}</span>
              </div>
            )}
            {snippet.note && <p className="leading-relaxed text-[#9aa7b6]">{snippet.note}</p>}
          </div>
        )}
      </div>

      {snippet.commandBreakdown && snippet.commandBreakdown.length > 0 && (
        <div className="rounded-lg border border-[#223042] bg-[#121a24] p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9aa7b6]">
            Qué hace cada comando
          </div>
          <ul className="mt-2.5 space-y-2.5">
            {snippet.commandBreakdown.map((item) => (
              <li
                key={item.command}
                className="flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:gap-3"
              >
                <code className="shrink-0 rounded bg-[#1c2736] px-2 py-0.5 font-mono text-[11px] text-[#79b8ff]">
                  {item.command}
                </code>
                <span className="text-xs leading-relaxed text-[#cfd9e3]">{item.purpose}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {snippet.outcome && (
        <div className="flex items-start gap-2.5 rounded-r-lg border-l-2 border-emerald-400 bg-emerald-950/20 px-4 py-3 text-[13px] leading-relaxed text-emerald-100">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            <strong className="font-semibold text-emerald-300">Qué logras al ejecutar esto: </strong>
            {snippet.outcome}
          </span>
        </div>
      )}
    </div>
  );
}
