import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamSessionsService } from './exam-sessions.service';
import { ExamSessionsController } from './exam-sessions.controller';
import { ExamSession } from './entities/exam-session.entity';
import { UserAnswer } from './entities/user-answer.entity';
import { Question } from '../questions/entities/question.entity';
import { QuestionsModule } from '../questions/questions.module';
import { QuizzesModule } from '../quizzes/quizzes.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { PdfService } from '../../common/services/pdf.service'; // Import PdfService

@Module({
    imports: [
        TypeOrmModule.forFeature([ExamSession, UserAnswer, Question]),
        QuestionsModule,
        QuizzesModule,
        AnalyticsModule,
    ],
    controllers: [ExamSessionsController],
    providers: [ExamSessionsService, PdfService], // Add PdfService
    exports: [ExamSessionsService],
})
export class ExamSessionsModule {}
