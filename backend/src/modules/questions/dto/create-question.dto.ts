import { Difficulty } from '../entities/question.entity';

export class CreateOptionDto {
    content: string;
    isCorrect: boolean;
}

export class CreateQuestionDto {
    content: string;
    topic: string;
    difficulty: Difficulty;
    explanation?: string;
    options: CreateOptionDto[];
}
