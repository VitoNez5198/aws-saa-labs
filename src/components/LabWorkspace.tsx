import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Clock,
  DollarSign,
  FlaskConical,
  Layers,
  ShieldCheck,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { LabDefinition, LabVariable } from '../types/lab';
import { interpolateTemplate } from '../utils/template';
import { CommandBlock } from './CommandBlock';
import { DiagramCard } from './DiagramCard';
import { QuizSection } from './QuizSection';
import { TroubleshootingCard } from './TroubleshootingCard';
import { VariablesPanel } from './VariablesPanel';

type WorkspaceTab = 'overview' | 'theory' | 'practice' | 'verify' | 'teardown';

interface LabWorkspaceProps {
  lab: LabDefinition;
  values: Record<string, string>;
  completedSteps: Record<string, boolean>;
  quizAnswers: Record<string, string>;
  progress: { completed: number; total: number; percent: number };
  onChangeVariable: (key: string, value: string) => void;
  onResetVariables: () => void;
  onToggleStep: (stepId: string) => void;
  onSelectQuizAnswer: (questionId: string, optionKey: string) => void;
  onResetQuiz: () => void;
}

const TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'overview', label: 'Resumen y Costos' },
  { id: 'theory', label: 'Materia y Diagrama' },
  { id: 'practice', label: 'Práctica Guiada' },
  { id: 'verify', label: 'Verificación y Reto' },
  { id: 'teardown', label: 'Teardown y Quiz' },
];

export function LabWorkspace({
  lab,
  values,
  completedSteps,
  quizAnswers,
  progress,
  onChangeVariable,
  onResetVariables,
  onToggleStep,
  onSelectQuizAnswer,
  onResetQuiz,
}: LabWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const variableMap = new Map<string, LabVariable>(lab.variables.map((v) => [v.key, v]));

  const renderInlineInputs = (keys: string[]) => (
    <div className="rounded-lg border border-[#539fe5]/35 bg-[#0f1722] p-4">
      <div className="text-xs font-semibold text-[#539fe5]">
        Pega aquí la salida devuelta por AWS para autocompletar los siguientes pasos
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {keys.map((key) => {
          const meta = variableMap.get(key);
          if (!meta) return null;
          const val = values[key] ?? '';
          return (
            <div key={key} className="space-y-1.5">
              <label htmlFor={`inline-${key}`} className="block text-xs font-medium text-[#d5dbdb]">
                {meta.label}
              </label>
              <div className="relative flex items-center">
                <input
                  id={`inline-${key}`}
                  type="text"
                  value={val}
                  onChange={(e) => onChangeVariable(key, e.target.value)}
                  placeholder={meta.placeholder}
                  className="w-full rounded border border-[#2d3b4d] bg-[#0b1016] px-3 py-2 pr-8 font-mono text-xs text-white placeholder-[#596675] focus:border-[#539fe5] focus:outline-none"
                />
                {val && (
                  <button
                    type="button"
                    onClick={() => onChangeVariable(key, '')}
                    aria-label={`Limpiar ${meta.label}`}
                    className="absolute right-2.5 text-[#7f8c9b] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
      {/* Cabecera del Lab */}
      <div className="rounded-lg border border-[#263241] bg-[#161e2d] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#a9b4c2]">
          <span className="rounded bg-[#ff9900]/15 px-2 py-0.5 font-semibold text-[#ff9900]">
            Módulo {lab.moduleNumber} · {lab.labNumber}
          </span>
          <span>{lab.domain}</span>
        </div>

        <h1 className="mt-2.5 text-xl font-bold text-white sm:text-2xl">{lab.title}</h1>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#d5dbdb]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#539fe5]" />
            {lab.duration}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
            Costo estimado: USD {lab.totalCostUsd.toFixed(2)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-[#ff9900]" />
            {progress.completed}/{progress.total} checks ({progress.percent}%)
          </span>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {lab.services.map((svc) => (
            <span
              key={svc}
              className="rounded border border-[#2d3b4d] bg-[#0f1419] px-2.5 py-0.5 text-[11px] text-[#d5dbdb]"
            >
              {svc}
            </span>
          ))}
        </div>
      </div>

      {/* Barra de pestañas */}
      <div className="mt-5 flex flex-wrap gap-2 border-b border-[#263241] pb-3.5">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#ff9900]/60 bg-[#ff9900]/15 text-[#ff9900]'
                  : 'border-[#263241] bg-[#161e2d] text-[#d5dbdb] hover:border-[#539fe5] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Contenido de pestaña */}
      <div className="mt-6 space-y-6">
        {activeTab === 'overview' && (
          <>
            <section className="rounded-lg border border-[#263241] bg-[#161e2d] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-emerald-400" />
                  <h2 className="text-base font-semibold text-white">
                    Verificación de Costos antes de empezar
                  </h2>
                </div>
                <span
                  className={`rounded border px-2.5 py-0.5 text-xs font-medium ${
                    lab.requiresCostApproval
                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {lab.requiresCostApproval ? 'Requiere aprobación' : 'Aprobado: USD 0.00'}
                </span>
              </div>

              <div className="mt-4 overflow-x-auto rounded border border-[#263241]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0f1b2a] text-[#a9b4c2]">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Servicio / Recurso</th>
                      <th className="px-3.5 py-2.5 font-semibold">Tarifa AWS</th>
                      <th className="px-3.5 py-2.5 font-semibold">Free Tier / Gratis</th>
                      <th className="px-3.5 py-2.5 font-semibold">Estimado (1 h)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263241] bg-[#0f1419] text-[#d5dbdb]">
                    {lab.costBreakdown.map((row) => (
                      <tr key={row.service}>
                        <td className="px-3.5 py-2.5 font-medium text-white">{row.service}</td>
                        <td className="px-3.5 py-2.5">{row.rate}</td>
                        <td className="px-3.5 py-2.5">{row.freeTier}</td>
                        <td className="px-3.5 py-2.5 font-semibold text-emerald-300">
                          {row.estimatedUsd}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#a9b4c2]">{lab.costNote}</p>
            </section>

            <section className="space-y-4 rounded-lg border border-[#263241] bg-[#161e2d] p-5 sm:p-6">
              <div>
                <h2 className="text-base font-semibold text-white">Escenario de Negocio</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#d5dbdb]">{lab.scenario}</p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">Qué demostrarás en este lab</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#d5dbdb]">
                  {lab.objectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded border border-[#ff9900]/35 bg-[#ff9900]/10 p-4 text-xs leading-relaxed text-[#f5d59c]">
                <span className="font-semibold text-[#ff9900]">Regla de oro SAA-C03: </span>
                {lab.goldenRule}
              </div>
            </section>
          </>
        )}

        {activeTab === 'theory' && (
          <>
            <DiagramCard diagram={lab.diagram} />

            {lab.theory.map((block) => (
              <section
                key={block.title}
                className="rounded-lg border border-[#263241] bg-[#161e2d] p-5 sm:p-6"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#539fe5]" />
                  <h3 className="text-base font-semibold text-white">{block.title}</h3>
                </div>

                {block.bullets && (
                  <ul className="mt-3.5 space-y-2 text-sm text-[#d5dbdb]">
                    {block.bullets.map((item) => (
                      <li
                        key={item}
                        className="rounded border border-[#263241] bg-[#0f1419] px-3.5 py-2.5 leading-relaxed"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {block.table && (
                  <div className="mt-3.5 overflow-x-auto rounded border border-[#263241]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0f1b2a] text-[#a9b4c2]">
                        <tr>
                          {block.table.headers.map((header) => (
                            <th key={header} className="px-3.5 py-2.5 font-semibold">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#263241] bg-[#0f1419] text-[#d5dbdb]">
                        {block.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 ${cIdx === 0 ? 'font-medium text-white' : ''}`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}

            <section className="rounded-lg border border-amber-500/35 bg-[#161e2d] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#ff9900]" />
                <h3 className="text-base font-semibold text-white">Trampas frecuentes en SAA-C03</h3>
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#d5dbdb]">
                {lab.examTraps.map((trap) => (
                  <li key={trap}>{trap}</li>
                ))}
              </ul>
            </section>
          </>
        )}

        {activeTab === 'practice' && (
          <div className="space-y-8">
            <VariablesPanel
              variables={lab.variables}
              values={values}
              onChange={onChangeVariable}
              onReset={onResetVariables}
            />

            {lab.parts.map((part) => (
              <section
                key={part.id}
                className="space-y-6 rounded-lg border border-[#263241] bg-[#161e2d] p-5 sm:p-7"
              >
                <div className="border-b border-[#263241] pb-4">
                  <div className="flex items-center gap-2.5">
                    <FlaskConical className="h-4 w-4 shrink-0 text-[#ff9900]" />
                    <h2 className="text-base font-semibold text-white sm:text-lg">{part.title}</h2>
                  </div>
                  {part.subtitle && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#a9b4c2]">
                      {part.subtitle}
                    </p>
                  )}
                </div>

                <div className="space-y-6">
                  {part.steps.map((step, stepIndex) => {
                    const done = Boolean(completedSteps[step.id]);
                    return (
                      <div
                        key={step.id}
                        className={`space-y-5 rounded-lg border p-5 transition-colors sm:p-6 ${
                          done
                            ? 'border-emerald-500/35 bg-emerald-950/15'
                            : 'border-[#263241] bg-[#111821]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleStep(step.id)}
                          className="flex w-full items-start gap-3 text-left"
                        >
                          <span className="mt-0.5 shrink-0">
                            {done ? (
                              <CheckSquare className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Square className="h-4 w-4 text-[#7f8c9b]" />
                            )}
                          </span>
                          <span className="flex-1">
                            <span className="mb-1 inline-block rounded bg-[#1c2638] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9aa7b6]">
                              Paso {stepIndex + 1}
                            </span>
                            <span
                              className={`block text-sm font-semibold sm:text-[15px] ${
                                done ? 'text-emerald-300' : 'text-white'
                              }`}
                            >
                              {step.title}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-[#a9b4c2]">
                              {step.description}
                            </span>
                          </span>
                        </button>

                        {step.instructions && (
                          <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-[#d5dbdb]">
                            {step.instructions.map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ol>
                        )}

                        {step.commands && (
                          <div className="space-y-6">
                            {step.commands.map((snippet) => (
                              <CommandBlock
                                key={snippet.id}
                                snippet={snippet}
                                values={values}
                                variables={lab.variables}
                              />
                            ))}
                          </div>
                        )}

                        {step.captureVariables && step.captureVariables.length > 0 && (
                          <div>{renderInlineInputs(step.captureVariables)}</div>
                        )}

                        {step.expectedOutput && (
                          <p className="rounded border border-[#223042] bg-[#0d141c] px-3.5 py-2.5 text-xs text-[#9aa7b6]">
                            <span className="font-semibold text-[#d5dbdb]">Salida esperada: </span>
                            {step.expectedOutput}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {part.partOutcome && (
                  <div className="pt-2">
                    <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs leading-relaxed text-emerald-100">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <div>
                        <div className="font-semibold text-emerald-300">
                          Qué lograste en esta parte
                        </div>
                        <p className="mt-1 text-[#d5e8df]">{part.partOutcome}</p>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            ))}
          </div>
        )}

        {activeTab === 'verify' && (
          <div className="space-y-6">
            <section className="space-y-5 rounded-lg border border-[#263241] bg-[#161e2d] p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b border-[#263241] pb-3.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <h2 className="text-base font-semibold text-white">Pruebas de Verificación</h2>
              </div>

              <div className="space-y-5">
                {lab.verification.map((item) => {
                  const key = `verify:${item.id}`;
                  const done = Boolean(completedSteps[key]);
                  const expected = interpolateTemplate(
                    item.expectedResult,
                    values,
                    lab.variables,
                  ).rendered;

                  return (
                    <div
                      key={item.id}
                      className={`space-y-4 rounded-lg border p-5 ${
                        done
                          ? 'border-emerald-500/35 bg-emerald-950/15'
                          : 'border-[#263241] bg-[#111821]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleStep(key)}
                          className="flex items-start gap-3 text-left"
                        >
                          <span className="mt-0.5 shrink-0">
                            {done ? (
                              <CheckSquare className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Square className="h-4 w-4 text-[#7f8c9b]" />
                            )}
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-white">
                              {item.title}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-[#a9b4c2]">
                              {item.description}
                            </span>
                          </span>
                        </button>

                        <span
                          className={`rounded px-2.5 py-0.5 text-[11px] font-medium ${
                            item.kind === 'happy'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-red-500/15 text-red-300'
                          }`}
                        >
                          {item.kind === 'happy' ? 'Caso feliz' : 'Caso negativo'}
                        </span>
                      </div>

                      {item.command && (
                        <CommandBlock
                          snippet={item.command}
                          values={values}
                          variables={lab.variables}
                        />
                      )}

                      <p className="rounded border border-[#223042] bg-[#0d141c] px-3.5 py-2.5 text-xs text-[#a9b4c2]">
                        <span className="font-semibold text-[#d5dbdb]">Resultado esperado: </span>
                        {expected}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <TroubleshootingCard challenge={lab.troubleshooting} />
          </div>
        )}

        {activeTab === 'teardown' && (
          <div className="space-y-6">
            <section className="space-y-5 rounded-lg border border-red-500/35 bg-[#161e2d] p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b border-[#263241] pb-3.5">
                <Trash2 className="h-4 w-4 text-red-400" />
                <h2 className="text-base font-semibold text-white">
                  Limpieza de Recursos (Teardown obligatorio)
                </h2>
              </div>

              <p className="text-xs leading-relaxed text-red-200">{lab.teardown.warning}</p>

              <div className="space-y-4">
                {lab.teardown.commands.map((snippet) => (
                  <CommandBlock
                    key={snippet.id}
                    snippet={snippet}
                    values={values}
                    variables={lab.variables}
                  />
                ))}
              </div>

              <div className="space-y-2.5 pt-2">
                {lab.teardown.checklist.map((item) => {
                  const key = `teardown:${item.id}`;
                  const done = Boolean(completedSteps[key]);
                  const label = interpolateTemplate(item.label, values, lab.variables).rendered;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleStep(key)}
                      className="flex w-full items-center gap-3 rounded-lg border border-[#263241] bg-[#111821] px-4 py-2.5 text-left text-xs text-[#d5dbdb] hover:border-[#539fe5]"
                    >
                      {done ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-[#7f8c9b]" />
                      )}
                      <span className={done ? 'text-emerald-300 line-through' : ''}>{label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <QuizSection
              questions={lab.quiz}
              answers={quizAnswers}
              onSelectAnswer={onSelectQuizAnswer}
              onReset={onResetQuiz}
            />
          </div>
        )}
      </div>
    </div>
  );
}
