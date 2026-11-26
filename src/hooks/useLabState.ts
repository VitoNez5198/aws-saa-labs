import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LabDefinition } from '../types/lab';

interface StoredLabState {
  values: Record<string, string>;
  completedSteps: Record<string, boolean>;
  quizAnswers: Record<string, string>;
}

const STORAGE_PREFIX = 'aws-saa-labs:v1:';

function buildDefaultValues(lab: LabDefinition): Record<string, string> {
  const initial: Record<string, string> = {};
  for (const v of lab.variables) {
    initial[v.key] = v.defaultValue;
  }
  return initial;
}

function loadState(lab: LabDefinition): StoredLabState {
  const defaults = buildDefaultValues(lab);
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${lab.id}`);
    if (!raw) {
      return { values: defaults, completedSteps: {}, quizAnswers: {} };
    }
    const parsed = JSON.parse(raw) as Partial<StoredLabState>;
    return {
      values: { ...defaults, ...(parsed.values ?? {}) },
      completedSteps: parsed.completedSteps ?? {},
      quizAnswers: parsed.quizAnswers ?? {},
    };
  } catch {
    return { values: defaults, completedSteps: {}, quizAnswers: {} };
  }
}

export function useLabState(lab: LabDefinition) {
  const [state, setState] = useState<StoredLabState>(() => loadState(lab));

  useEffect(() => {
    setState(loadState(lab));
  }, [lab.id]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${lab.id}`, JSON.stringify(state));
    } catch {
      // Ignora errores de cuota en navegadores restringidos
    }
  }, [lab.id, state]);

  const setVariable = useCallback((key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      values: { ...prev.values, [key]: value },
    }));
  }, []);

  const resetVariables = useCallback(() => {
    setState((prev) => ({
      ...prev,
      values: buildDefaultValues(lab),
    }));
  }, [lab]);

  const toggleStep = useCallback((stepId: string) => {
    setState((prev) => ({
      ...prev,
      completedSteps: {
        ...prev.completedSteps,
        [stepId]: !prev.completedSteps[stepId],
      },
    }));
  }, []);

  const selectQuizAnswer = useCallback((questionId: string, optionKey: string) => {
    setState((prev) => ({
      ...prev,
      quizAnswers: { ...prev.quizAnswers, [questionId]: optionKey },
    }));
  }, []);

  const resetQuiz = useCallback(() => {
    setState((prev) => ({
      ...prev,
      quizAnswers: {},
    }));
  }, []);

  const progress = useMemo(() => {
    const stepIds = [
      ...lab.parts.flatMap((part) => part.steps.map((step) => step.id)),
      ...lab.verification.map((item) => `verify:${item.id}`),
      ...lab.teardown.checklist.map((item) => `teardown:${item.id}`),
    ];
    const total = stepIds.length;
    const completed = stepIds.filter((id) => Boolean(state.completedSteps[id])).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
  }, [lab, state.completedSteps]);

  return {
    values: state.values,
    completedSteps: state.completedSteps,
    quizAnswers: state.quizAnswers,
    progress,
    setVariable,
    resetVariables,
    toggleStep,
    selectQuizAnswer,
    resetQuiz,
  };
}
