export interface Option {
  id: number;
  content: string;
  isCorrect?: boolean;
}

export interface Question {
  id: number;
  content: string;
  topic: string;
  difficulty: string;
  explanation?: string;
  options: Option[];
  topicObj?: { id: number; name: string };
  externalId?: string;
  source?: string;
}

export interface ExamSession {
  sessionId: number;
  questions: Question[];
}

export interface SubmitAnswer {
  questionId: number;
  selectedOptionId: number;
}

export interface UserAnswer {
  id: number;
  isCorrect: boolean;
  question: Question;
  selectedOption: Option;
}

export interface ExamResult {
  id: number;
  score: number;
  totalQuestions: number;
  status: string;
  userAnswers: UserAnswer[];
}