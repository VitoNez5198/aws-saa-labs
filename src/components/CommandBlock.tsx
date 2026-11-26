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
    <div className="overflow-hidden rounded-md border border-[#263241] bg-[#0b1016]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263241] bg-[#121a24] px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="rounded bg-[#263241] px-2 py-0.5 font-mono text-[11px] font-medium text-[#ff9900]">
            {LANG_LABEL[snippet.language]}
          </span>
          <span className="truncate text-xs font-medium text-[#d5dbdb]">{snippet.title}</span>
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

      {snippet.explanation && (
        <div className="border-b border-[#1e2936] bg-[#101822] px-3.5 py-2 text-xs leading-relaxed text-[#b9c5d3]">
          {snippet.explanation}
        </div>
      )}

      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[#e6edf3]">
        <code>{rendered}</code>
      </pre>

      {snippet.commandBreakdown && snippet.commandBreakdown.length > 0 && (
        <div className="border-t border-[#1e2936] bg-[#0e151d] px-3.5 py-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#a9b4c2]">
            Qué hace cada comando
          </div>
          <ul className="mt-1.5 space-y-1.5 text-xs">
            {snippet.commandBreakdown.map((item) => (
              <li key={item.command} className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <code className="shrink-0 font-mono text-[11px] text-[#539fe5]">
                  {item.command}
                </code>
                <span className="text-[#c5d0dc]">{item.purpose}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {snippet.outcome && (
        <div className="flex items-start gap-2 border-t border-emerald-500/20 bg-emerald-950/20 px-3.5 py-2 text-xs text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>
            <strong className="font-semibold text-emerald-300">Qué logras al ejecutar esto: </strong>
            {snippet.outcome}
          </span>
        </div>
      )}

      {(missingKeys.length > 0 || snippet.note) && (
        <div className="space-y-1 border-t border-[#1e2936] bg-[#0f161f] px-3 py-2 text-[11px]">
          {missingKeys.length > 0 && (
            <div className="flex items-center gap-1.5 text-amber-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>Falta completar: {missingKeys.join(', ')}</span>
            </div>
          )}
          {snippet.note && <p className="text-[#9aa7b6]">{snippet.note}</p>}
        </div>
      )}
    </div>
  );
}
