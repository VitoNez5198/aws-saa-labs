import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../types/lab';

interface QuizSectionProps {
  questions: QuizQuestion[];
  answers: Record<string, string>;
  onSelectAnswer: (questionId: string, optionKey: string) => void;
  onReset: () => void;
}

export function QuizSection({
  questions,
  answers,
  onSelectAnswer,
  onReset,
}: QuizSectionProps) {
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.answer).length;

  return (
    <section className="rounded-md border border-[#263241] bg-[#161e2d] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263241] pb-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[#ff9900]" />
          <div>
            <h3 className="text-base font-semibold text-white">Mini-Quiz SAA-C03</h3>
            <p className="text-xs text-[#a9b4c2]">
              Respondidas: {answeredCount}/{questions.length} · Correctas: {correctCount}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded border border-[#2d3b4d] bg-[#0f1419] px-2.5 py-1 text-xs text-[#d5dbdb] hover:border-[#539fe5] hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reiniciar quiz</span>
        </button>
      </div>

      <div className="mt-4 space-y-5">
        {questions.map((q, index) => {
          const selected = answers[q.id];
          const isAnswered = Boolean(selected);

          return (
            <div key={q.id} className="rounded border border-[#263241] bg-[#0f1419] p-4">
              <p className="text-sm font-medium text-white">
                {index + 1}. {q.question}
              </p>

              <div className="mt-3 space-y-2">
                {q.options.map((opt) => {
                  const isSelected = selected === opt.key;
                  const isCorrect = opt.key === q.answer;

                  let style =
                    'border-[#263241] bg-[#161e2d] text-[#d5dbdb] hover:border-[#539fe5]';
                  if (isAnswered) {
                    if (isCorrect) {
                      style = 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200';
                    } else if (isSelected) {
                      style = 'border-red-500/50 bg-red-500/15 text-red-200';
                    } else {
                      style = 'border-[#263241] bg-[#111821] text-[#8d99a7]';
                    }
                  }

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onSelectAnswer(q.id, opt.key)}
                      className={`flex w-full items-start gap-2.5 rounded border px-3 py-2 text-left text-xs transition-colors ${style}`}
                    >
                      <span className="mt-0.5 font-semibold">{opt.key})</span>
                      <span className="flex-1">{opt.text}</span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="mt-3 rounded border border-[#263241] bg-[#121b26] px-3 py-2 text-xs text-[#d5dbdb]">
                  <span className="font-semibold text-white">Explicación: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
