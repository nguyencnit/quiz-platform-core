export class SubmitAnswerDto {
    questionId: number;
    selectedOptionId: number;
}

export class SubmitExamDto {
    answers: SubmitAnswerDto[];
}
