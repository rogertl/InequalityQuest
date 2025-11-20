
export enum Difficulty {
  CONCEPT = 'CONCEPT', // Basics: a+b >= 2sqrt(ab)
  PRACTICE = 'PRACTICE', // Standard textbook problems
  ADVANCED = 'ADVANCED', // "1" substitution technique, etc.
  CHALLENGE = 'CHALLENGE' // Complex variations
}

export interface Question {
  id: string;
  text: string; // The markdown/text of the question
  options?: string[]; // For Multiple Choice
  correctOptionIndex?: number;
  correctAnswerText?: string; // For open ended (if we supported it, sticking to MC for simplicity/validation)
  explanation: string; // Step by step reasoning
  hint: string;
  difficulty: Difficulty;
}

// New Structures for Guided Practice
export interface GuidedStep {
  id: number;
  instruction: string; // e.g., "第一步：识别 a 和 b"
  options: string[];
  correctOptionIndex: number;
  explanation: string; // Explain why this step is correct
  wrongFeedback: string[]; // Specific feedback for each option if selected (optional)
}

export interface GuidedProblem {
  id: string;
  title: string;
  problemText: string; // The main context
  steps: GuidedStep[];
  summary: string; // Final wrap up of the whole problem
}

export interface UserState {
  xp: number;
  level: number;
  streak: number;
  completedQuestions: number;
  failures: number; // Total wrong answers
  weaknessStats: Record<string, number>; // e.g. { 'CONCEPT': 5, 'CALCULATION': 2 }
}

export type ViewState = 'HOME' | 'VISUAL_PROOF' | 'GAME_MODE' | 'PRACTICE_MODE';

export const WEAKNESS_TYPES = [
  { id: 'CONCEPT', label: '概念不清', color: 'bg-blue-500' },
  { id: 'CALCULATION', label: '计算错误', color: 'bg-orange-500' },
  { id: 'TRANSFORMATION', label: '变形技巧掌握不足', color: 'bg-purple-500' },
  { id: 'CONDITION', label: '忽略条件 (如正数)', color: 'bg-rose-500' }, 
  { id: 'MISREAD', label: '审题失误', color: 'bg-slate-500' }
];
