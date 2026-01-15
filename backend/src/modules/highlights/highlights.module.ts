import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HighlightsService } from './highlights.service';
import { HighlightsController } from './highlights.controller';
import { QuestionHighlight } from '../questions/entities/question-highlight.entity';
import { Question } from '../questions/entities/question.entity';
import { Option } from '../questions/entities/option.entity';

@Module({
    imports: [TypeOrmModule.forFeature([QuestionHighlight, Question, Option])],
    controllers: [HighlightsController],
    providers: [HighlightsService],
})
export class HighlightsModule {}
