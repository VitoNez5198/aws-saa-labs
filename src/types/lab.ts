export interface CostRow {
  service: string;
  rate: string;
  freeTier: string;
  estimatedUsd: string;
}

export interface LabVariable {
  key: string;
  label: string;
  placeholder: string;
  defaultValue: string;
  helper: string;
  group: 'config' | 'captured';
}

export interface CommandSnippet {
  id: string;
  title: string;
  language: 'powershell' | 'json' | 'bash';
  code: string;
  explanation?: string;
  commandBreakdown?: {
    command: string;
    purpose: string;
  }[];
  outcome?: string;
  note?: string;
}

export interface LabStep {
  id: string;
  title: string;
  description: string;
  instructions?: string[];
  commands?: CommandSnippet[];
  captureVariables?: string[];
  expectedOutput?: string;
}

export interface LabPart {
  id: string;
  title: string;
  subtitle?: string;
  partOutcome?: string;
  steps: LabStep[];
}

export interface TheoryBlock {
  title: string;
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface TroubleshootingChallenge {
  scenario: string;
  task: string;
  hints: {
    title: string;
    content: string;
  }[];
  solution: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string;
  }[];
  answer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface LabDiagram {
  title: string;
  caption: string;
  imagePath: string;
  drawioPath: string;
  flowSteps: string[];
}

export interface LabVerificationItem {
  id: string;
  title: string;
  kind: 'happy' | 'negative';
  description: string;
  command?: CommandSnippet;
  expectedResult: string;
}

export interface LabDefinition {
  id: string;
  moduleNumber: string;
  moduleTitle: string;
  labNumber: string;
  title: string;
  domain: string;
  duration: string;
  services: string[];
  totalCostUsd: number;
  requiresCostApproval: boolean;
  costNote: string;
  costBreakdown: CostRow[];
  scenario: string;
  objectives: string[];
  goldenRule: string;
  diagram: LabDiagram;
  theory: TheoryBlock[];
  examTraps: string[];
  variables: LabVariable[];
  parts: LabPart[];
  verification: LabVerificationItem[];
  troubleshooting: TroubleshootingChallenge;
  teardown: {
    warning: string;
    commands: CommandSnippet[];
    checklist: { id: string; label: string }[];
  };
  quiz: QuizQuestion[];
}

export interface ModuleCatalogLabEntry {
  id: string;
  labNumber: string;
  title: string;
  costLabel: string;
  ready: boolean;
}

export interface ModuleCatalogEntry {
  moduleNumber: string;
  title: string;
  domain: string;
  labs: ModuleCatalogLabEntry[];
}
