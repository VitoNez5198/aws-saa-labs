import type { LabVariable } from '../types/lab';

export interface InterpolatedResult {
  rendered: string;
  missingKeys: string[];
}

export function interpolateTemplate(
  code: string,
  values: Record<string, string>,
  variables: LabVariable[],
): InterpolatedResult {
  const varMap = new Map(variables.map((item) => [item.key, item]));
  const missingSet = new Set<string>();

  const rendered = code.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_match, key: string) => {
    const val = values[key]?.trim();
    if (val) {
      return val;
    }
    missingSet.add(key);
    const meta = varMap.get(key);
    return meta ? `<${meta.placeholder}>` : `<${key}>`;
  });

  return {
    rendered,
    missingKeys: Array.from(missingSet),
  };
}
