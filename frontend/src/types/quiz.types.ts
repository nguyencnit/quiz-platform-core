export interface Option {
  id: number;
  content: string;
  isCorrect?: boolean; // Optional because it might be hidden during exam
}

export interface Question {
  id: number;
  content: string;
  topic: string;
  difficulty: string;
  explanation?: string;
  options: Option[];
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