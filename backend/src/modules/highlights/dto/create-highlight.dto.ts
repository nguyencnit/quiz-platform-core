export class CreateHighlightDto {
    questionId: number;
    optionId?: number;
    startIndex: number;
    endIndex: number;
    text: string;
    color?: string;
    isGlobal?: boolean; // Only for admin
}
