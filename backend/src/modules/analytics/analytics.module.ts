import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { UserAnswer } from '../exam-sessions/entities/user-answer.entity';
import { Question } from '../questions/entities/question.entity';
import { Topic } from '../questions/entities/topic.entity';
import { ExamSession } from '../exam-sessions/entities/exam-session.entity';
import { Quiz } from '../quizzes/entities/quiz.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserAnswer, Question, Topic, ExamSession, Quiz])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}