export class CreateQuizDto {
    title: string;
    description?: string;
    durationMinutes: number;
    questionCount: number;
    passPercentage: number;
    topicId?: number;
}
