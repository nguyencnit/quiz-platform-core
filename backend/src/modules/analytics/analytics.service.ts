import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserAnswer } from '../exam-sessions/entities/user-answer.entity';
import { User } from '../users/entities/user.entity';
import { Question } from '../questions/entities/question.entity';
import { Topic } from '../questions/entities/topic.entity';
import { Quiz } from '../quizzes/entities/quiz.entity';
import { ExamSession, ExamStatus } from '../exam-sessions/entities/exam-session.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(UserAnswer)
    private userAnswerRepository: Repository<UserAnswer>,
    @InjectRepository(Question)
    private questionRepository: Repository<Question>,
    @InjectRepository(Topic)
    private topicRepository: Repository<Topic>,
    @InjectRepository(ExamSession)
    private examSessionRepository: Repository<ExamSession>,
    @InjectRepository(Quiz)
    private quizRepository: Repository<Quiz>,
  ) {}

  async getQuestionStats(user: User, questionId: number) {
    const stats = await this.userAnswerRepository
      .createQueryBuilder('ua')
      .leftJoin('ua.examSession', 'session')
      .where('session.userId = :userId', { userId: user.id })
      .andWhere('ua.questionId = :questionId', { questionId })
      .select([
        'COUNT(ua.id) as totalAttempts',
        'SUM(CASE WHEN ua.isCorrect = 1 THEN 1 ELSE 0 END) as correctCount',
      ])
      .getRawOne();

    const totalAttempts = parseInt(stats.totalAttempts) || 0;
    const correctCount = parseInt(stats.correctCount) || 0;
    const incorrectCount = totalAttempts - correctCount;

    return {
      questionId,
      totalAttempts,
      correctCount,
      incorrectCount,
      accuracy: totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0,
    };
  }

  async getTopicStats(user: User) {
      const topics = await this.topicRepository.find({ relations: ['questions'] });
      
      const userAnswers = await this.userAnswerRepository
        .createQueryBuilder('ua')
        .leftJoin('ua.examSession', 'session')
        .where('session.userId = :userId', { userId: user.id })
        .select(['ua.questionId', 'ua.isCorrect'])
        .getRawMany();

      const questionStatsMap = new Map<number, { attempts: number, correct: number }>();
      userAnswers.forEach(ua => {
          const qId = ua.ua_questionId;
          const isCorrect = ua.ua_isCorrect === 1;
          
          if (!questionStatsMap.has(qId)) {
              questionStatsMap.set(qId, { attempts: 0, correct: 0 });
          }
          const stat = questionStatsMap.get(qId)!;
          stat.attempts++;
          if (isCorrect) stat.correct++;
      });

      return topics.map(topic => {
          const totalQuestions = topic.questions.length;
          let attemptedQuestions = 0;
          let totalCorrectAnswers = 0;
          let totalAttemptsInTopic = 0;
          const unattemptedQuestionIds: number[] = [];

          topic.questions.forEach(q => {
              const stats = questionStatsMap.get(q.id);
              if (stats) {
                  attemptedQuestions++;
                  totalCorrectAnswers += stats.correct;
                  totalAttemptsInTopic += stats.attempts;
              } else {
                  unattemptedQuestionIds.push(q.id);
              }
          });

          const accuracy = totalAttemptsInTopic > 0 
            ? Math.round((totalCorrectAnswers / totalAttemptsInTopic) * 100) 
            : 0;

          const progress = totalQuestions > 0 
            ? Math.round((attemptedQuestions / totalQuestions) * 100) 
            : 0;

          return {
              topicId: topic.id,
              topicName: topic.name,
              totalQuestions,
              attemptedQuestions,
              unattemptedCount: totalQuestions - attemptedQuestions,
              progress,
              accuracy,
              unattemptedQuestionIds
          };
      });
  }

  async getQuizStats(user: User, quizId: number) {
      const quiz = await this.quizRepository.findOne({ 
          where: { id: quizId },
          relations: ['topic', 'topic.questions'] 
      });

      if (!quiz) {
          throw new NotFoundException('Quiz not found');
      }

      // 1. Session Stats
      const sessions = await this.examSessionRepository.find({
          where: { 
              user: { id: user.id }, 
              quiz: { id: quizId },
              status: ExamStatus.COMPLETED
          },
          order: { endTime: 'DESC' }
      });

      const totalSessions = sessions.length;
      const avgScore = totalSessions > 0 
          ? Math.round(sessions.reduce((sum, s) => sum + s.score, 0) / totalSessions) 
          : 0;
      const highestScore = totalSessions > 0 
          ? Math.max(...sessions.map(s => s.score)) 
          : 0;
      
      // 2. Question Stats (within this Quiz's scope - i.e., its Topic)
      // Note: If Quiz is just a subset of Topic, this stats covers the whole Topic currently.
      // Ideally, if Quiz has specific questions, we filter by them.
      // For now, we assume Quiz covers the Topic.
      
      const questions = quiz.topic ? quiz.topic.questions : [];
      
      // Reuse logic to get stats for these questions
      const userAnswers = await this.userAnswerRepository
        .createQueryBuilder('ua')
        .leftJoin('ua.examSession', 'session')
        .where('session.userId = :userId', { userId: user.id })
        .andWhere('ua.questionId IN (:...qIds)', { qIds: questions.map(q => q.id).concat([-1]) }) // Handle empty list
        .select(['ua.questionId', 'ua.isCorrect'])
        .getRawMany();

      const questionStatsMap = new Map<number, { attempts: number, correct: number }>();
      userAnswers.forEach(ua => {
          const qId = ua.ua_questionId;
          const isCorrect = ua.ua_isCorrect === 1;
          
          if (!questionStatsMap.has(qId)) {
              questionStatsMap.set(qId, { attempts: 0, correct: 0 });
          }
          const stat = questionStatsMap.get(qId)!;
          stat.attempts++;
          if (isCorrect) stat.correct++;
      });

      const questionStats = questions.map(q => {
          const stats = questionStatsMap.get(q.id) || { attempts: 0, correct: 0 };
          return {
              questionId: q.id,
              content: q.content.substring(0, 100) + '...', // Preview
              attempts: stats.attempts,
              correct: stats.correct,
              incorrect: stats.attempts - stats.correct,
              accuracy: stats.attempts > 0 ? Math.round((stats.correct / stats.attempts) * 100) : 0,
              status: stats.attempts === 0 ? 'Unattempted' : (stats.correct === stats.attempts ? 'Mastered' : 'Learning')
          };
      });

      return {
          quizTitle: quiz.title,
          totalSessions,
          avgScore,
          highestScore,
          totalQuestions: questions.length,
          questionStats
      };
  }
}