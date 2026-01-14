import { ExamMode } from '../entities/exam-session.entity';

export class StartExamDto {
  mode: ExamMode;
  topic?: string;
  questionCount?: number;
}