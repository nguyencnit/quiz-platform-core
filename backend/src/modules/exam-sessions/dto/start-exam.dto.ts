import { ExamMode } from '../entities/exam-session.entity';

export class StartExamDto {
    mode: ExamMode;
    topic?: string; // Legacy support
    questionCount?: number; // Legacy support
    quizId?: number; // Start exam from a specific Quiz configuration
    questionIds?: number[]; // New: Start exam with specific list of questions
}
