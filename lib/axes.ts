export type AxisId = 'harness' | 'context' | 'evals';

export const AXES: readonly { id: AxisId; name: string; line: string; question: string; tests: string }[] = [
  { id: 'harness', name: 'Harness', line: 'Agents that hold up.', question: 'How much can an agent do unsupervised?', tests: 'Rules, sandboxes, verification loops.' },
  { id: 'context', name: 'Context', line: 'Give agents the right memory.', question: 'What should a model see, and when?', tests: 'Memory, skills, connectors.' },
  { id: 'evals', name: 'Evals', line: 'Proof over demos.', question: 'Is it better, or just newer?', tests: 'Quality, regressions, cost per successful task.' },
];
