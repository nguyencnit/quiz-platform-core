import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { UserAnswer } from '../exam-sessions/entities/user-answer.entity';
import { Question } from '../questions/entities/question.entity';
import { Topic } from '../questions/entities/topic.entity';
import { ExamSession } from '../exam-sessions/entities/exam-session.entity';
import { Quiz } from '../quizzes/entities/quiz.entity';
import { User } from '../users/entities/user.entity';
import { LearningProgress } from './entities/learning-progress.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserAnswer,
            Question,
            Topic,
            ExamSession,
            Quiz,
            User,
            LearningProgress,
        ]),
    ],
    controllers: [AnalyticsController],
    providers: [AnalyticsService],
    exports: [AnalyticsService], // Export service to use in ExamSessionsModule
})
export class AnalyticsModule {}
