import { create } from 'zustand';
import type { Question } from '../types/quiz.types';

interface QuizState {
  sessionId: number | null;
  mode: 'Practice' | 'Exam' | 'Custom' | null;
  questions: Question[];
  currentQuestionIndex: number;
  answers: Record<number, number[]>;
  durationMinutes: number; // New field
  setExamSession: (sessionId: number, mode: 'Practice' | 'Exam' | 'Custom', questions: Question[]) => void;
  toggleAnswer: (questionId: number, optionId: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  resetQuiz: () => void;
}

export const useQuizStore = create<QuizState>((set) => ({
  sessionId: null,
  mode: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: {},
  durationMinutes: 0,
  setExamSession: (sessionId, mode, questions) => set({ sessionId, mode, questions, currentQuestionIndex: 0, answers: {}, durationMinutes: 0 }),
  
  toggleAnswer: (questionId, optionId) =>
    set((state) => {
      const currentAnswers = state.answers[questionId] || [];
      const isSelected = currentAnswers.includes(optionId);
      
      let newAnswers;
      if (isSelected) {
        newAnswers = currentAnswers.filter((id) => id !== optionId);
      } else {
        newAnswers = [...currentAnswers, optionId];
      }

      return {
        answers: { ...state.answers, [questionId]: newAnswers },
      };
    }),

  nextQuestion: () =>
    set((state) => ({
      currentQuestionIndex: Math.min(state.currentQuestionIndex + 1, state.questions.length - 1),
    })),
  prevQuestion: () =>
    set((state) => ({
      currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0),
    })),
  resetQuiz: () => set({ sessionId: null, mode: null, questions: [], currentQuestionIndex: 0, answers: {}, durationMinutes: 0 }),
}));