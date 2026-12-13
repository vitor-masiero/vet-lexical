export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
  examples: string[];
  synonyms: string[];
  tags: string[];
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  source: "manual" | "glossary" | "ai" | string;
  tags: string[];
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt: string | null;
  glossaryEntryId: string | null;
  createdAt: string;
}

export interface StudyStats {
  dueCount: number;
  masteredCount: number;
  totalCards: number;
  reviewedToday: number;
  dailyGoal: number;
  streakDays: number;
}

export interface WordExample {
  texto: string;
  fonte: string;
}

export interface WordDefinition {
  termo: string;
  definicao: string;
  exemplos: WordExample[];
  sinonimos: string[];
  observacao: string;
  tagsSugeridas?: string[];
}

export interface GeneratedCard {
  front: string;
  back: string;
}
