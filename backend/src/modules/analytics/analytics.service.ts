import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { UserAnswer } from '../exam-sessions/entities/user-answer.entity';
import { User } from '../users/entities/user.entity';
import { Question } from '../questions/entities/question.entity';
import { Topic } from '../questions/entities/topic.entity';
import { Quiz } from '../quizzes/entities/quiz.entity';
import {
    ExamSession,
    ExamStatus,
} from '../exam-sessions/entities/exam-session.entity';
import { LearningProgress } from './entities/learning-progress.entity';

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
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(LearningProgress)
        private learningProgressRepository: Repository<LearningProgress>,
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
            accuracy:
                totalAttempts > 0
                    ? Math.round((correctCount / totalAttempts) * 100)
                    : 0,
        };
    }

    async getTopicStats(user: User) {
        const topics = await this.topicRepository.find({
            relations: ['questions'],
        });

        const userAnswers = await this.userAnswerRepository
            .createQueryBuilder('ua')
            .leftJoin('ua.examSession', 'session')
            .where('session.userId = :userId', { userId: user.id })
            .select(['ua.questionId', 'ua.isCorrect'])
            .getRawMany();

        const questionStatsMap = new Map<
            number,
            { attempts: number; correct: number }
        >();
        userAnswers.forEach((ua) => {
            const qId = ua.ua_questionId;
            const isCorrect = ua.ua_isCorrect === 1;

            if (!questionStatsMap.has(qId)) {
                questionStatsMap.set(qId, { attempts: 0, correct: 0 });
            }
            const stat = questionStatsMap.get(qId)!;
            stat.attempts++;
            if (isCorrect) stat.correct++;
        });

        return topics.map((topic) => {
            const totalQuestions = topic.questions.length;
            let attemptedQuestions = 0;
            let totalCorrectAnswers = 0;
            let totalAttemptsInTopic = 0;
            const unattemptedQuestionIds: number[] = [];

            topic.questions.forEach((q) => {
                const stats = questionStatsMap.get(q.id);
                if (stats) {
                    attemptedQuestions++;
                    totalCorrectAnswers += stats.correct;
                    totalAttemptsInTopic += stats.attempts;
                } else {
                    unattemptedQuestionIds.push(q.id);
                }
            });

            const accuracy =
                totalAttemptsInTopic > 0
                    ? Math.round(
                          (totalCorrectAnswers / totalAttemptsInTopic) * 100,
                      )
                    : 0;

            const progress =
                totalQuestions > 0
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
                unattemptedQuestionIds,
            };
        });
    }

    async getQuizStats(user: User, quizId: number) {
        const quiz = await this.quizRepository.findOne({
            where: { id: quizId },
            relations: ['topic', 'topic.questions'],
        });

        if (!quiz) {
            throw new NotFoundException('Quiz not found');
        }

        const sessions = await this.examSessionRepository.find({
            where: {
                user: { id: user.id },
                quiz: { id: quizId },
                status: ExamStatus.COMPLETED,
            },
            order: { endTime: 'DESC' },
        });

        const totalSessions = sessions.length;
        const avgScore =
            totalSessions > 0
                ? Math.round(
                      sessions.reduce((sum, s) => sum + s.score, 0) /
                          totalSessions,
                  )
                : 0;
        const highestScore =
            totalSessions > 0 ? Math.max(...sessions.map((s) => s.score)) : 0;

        const questions = quiz.topic ? quiz.topic.questions : [];

        const userAnswers = await this.userAnswerRepository
            .createQueryBuilder('ua')
            .leftJoin('ua.examSession', 'session')
            .where('session.userId = :userId', { userId: user.id })
            .andWhere('ua.questionId IN (:...qIds)', {
                qIds: questions.map((q) => q.id).concat([-1]),
            })
            .select(['ua.questionId', 'ua.isCorrect'])
            .getRawMany();

        const questionStatsMap = new Map<
            number,
            { attempts: number; correct: number }
        >();
        userAnswers.forEach((ua) => {
            const qId = ua.ua_questionId;
            const isCorrect = ua.ua_isCorrect === 1;

            if (!questionStatsMap.has(qId)) {
                questionStatsMap.set(qId, { attempts: 0, correct: 0 });
            }
            const stat = questionStatsMap.get(qId)!;
            stat.attempts++;
            if (isCorrect) stat.correct++;
        });

        const questionStats = questions.map((q) => {
            const stats = questionStatsMap.get(q.id) || {
                attempts: 0,
                correct: 0,
            };
            return {
                questionId: q.id,
                content: q.content.substring(0, 100) + '...',
                attempts: stats.attempts,
                correct: stats.correct,
                incorrect: stats.attempts - stats.correct,
                accuracy:
                    stats.attempts > 0
                        ? Math.round((stats.correct / stats.attempts) * 100)
                        : 0,
                status:
                    stats.attempts === 0
                        ? 'Unattempted'
                        : stats.correct === stats.attempts
                          ? 'Mastered'
                          : 'Learning',
            };
        });

        return {
            quizTitle: quiz.title,
            totalSessions,
            avgScore,
            highestScore,
            totalQuestions: questions.length,
            questionStats,
        };
    }

    async getAdminStats() {
        const totalUsers = await this.userRepository.count();
        const totalQuizzes = await this.quizRepository.count();
        const totalQuestions = await this.questionRepository.count();
        const totalSessions = await this.examSessionRepository.count();

        return {
            totalUsers,
            totalQuizzes,
            totalQuestions,
            totalSessions,
        };
    }

    async getMistakeBank(user: User): Promise<{ questionIds: number[] }> {
        const dueReviews = await this.learningProgressRepository.find({
            where: {
                user: { id: user.id },
                nextReviewDate: LessThanOrEqual(new Date()),
                isMastered: false,
            },
            relations: ['question'],
        });

        const questionIds = dueReviews.map((lp) => lp.question.id);

        if (questionIds.length === 0) {
            const incorrectAnswers = await this.userAnswerRepository
                .createQueryBuilder('ua')
                .leftJoin('ua.examSession', 'session')
                .where('session.userId = :userId', { userId: user.id })
                .andWhere('ua.isCorrect = :isCorrect', { isCorrect: false })
                .select('ua.questionId')
                .distinct(true)
                .getRawMany();

            return {
                questionIds: incorrectAnswers.map((a) => a.ua_questionId),
            };
        }

        return { questionIds };
    }

    async updateLearningProgress(
        user: User,
        questionId: number,
        isCorrect: boolean,
    ) {
        let progress = await this.learningProgressRepository.findOne({
            where: { user: { id: user.id }, question: { id: questionId } },
        });

        if (!progress) {
            progress = this.learningProgressRepository.create({
                user,
                question: { id: questionId } as Question,
                streak: 0,
                nextReviewDate: new Date(),
            });
        }

        if (isCorrect) {
            progress.streak += 1;
            let daysToAdd = 1;
            if (progress.streak === 2) daysToAdd = 3;
            else if (progress.streak === 3) daysToAdd = 7;
            else if (progress.streak === 4) daysToAdd = 14;
            else if (progress.streak >= 5) {
                daysToAdd = 30;
                progress.isMastered = true;
            }

            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + daysToAdd);
            progress.nextReviewDate = nextDate;
        } else {
            progress.streak = 0;
            progress.nextReviewDate = new Date();
            progress.isMastered = false;
        }

        await this.learningProgressRepository.save(progress);
    }

    async getAdminChartData() {
        // 1. Sessions per day (Last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const sessions = await this.examSessionRepository
            .createQueryBuilder('session')
            .where('session.createdAt >= :date', { date: sevenDaysAgo })
            .select('DATE(session.createdAt) as date')
            .addSelect('COUNT(session.id) as count')
            .groupBy('date')
            .orderBy('date', 'ASC')
            .getRawMany();

        // 2. Pass/Fail Ratio
        const passFail = await this.examSessionRepository
            .createQueryBuilder('session')
            .where('session.status = :status', { status: ExamStatus.COMPLETED })
            .select(
                'SUM(CASE WHEN session.score >= (session.totalQuestions * 0.72) THEN 1 ELSE 0 END) as passed',
            )
            .addSelect(
                'SUM(CASE WHEN session.score < (session.totalQuestions * 0.72) THEN 1 ELSE 0 END) as failed',
            )
            .getRawOne();

        return {
            sessionsByDay: sessions.map((s) => ({
                date: new Date(s.date).toLocaleDateString(),
                count: parseInt(s.count),
            })),
            passFail: {
                passed: parseInt(passFail.passed) || 0,
                failed: parseInt(passFail.failed) || 0,
            },
        };
    }

    async getRecentActivity() {
        return this.examSessionRepository.find({
            where: { status: ExamStatus.COMPLETED },
            order: { endTime: 'DESC' },
            take: 10,
            relations: ['user', 'quiz'],
        });
    }
}

// Need to import LessThanOrEqual for getMistakeBank
import { LessThanOrEqual } from 'typeorm';
