import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
    ExamSession,
    ExamStatus,
    ExamMode,
} from './entities/exam-session.entity';
import { UserAnswer } from './entities/user-answer.entity';
import { StartExamDto } from './dto/start-exam.dto';
import { SubmitExamDto } from './dto/submit-exam.dto';
import { User } from '../users/entities/user.entity';
import { QuestionsService } from '../questions/questions.service';
import { QuizzesService } from '../quizzes/quizzes.service';
import { Quiz } from '../quizzes/entities/quiz.entity';
import { Question } from '../questions/entities/question.entity';
import { AnalyticsService } from '../analytics/analytics.service';

@Injectable()
export class ExamSessionsService {
    constructor(
        @InjectRepository(ExamSession)
        private examSessionsRepository: Repository<ExamSession>,
        @InjectRepository(UserAnswer)
        private userAnswersRepository: Repository<UserAnswer>,
        private questionsService: QuestionsService,
        private quizzesService: QuizzesService,
        @InjectRepository(Question)
        private questionRepository: Repository<Question>,
        private analyticsService: AnalyticsService,
    ) {}

    private shuffleArray<T>(array: T[]): T[] {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    async startExam(user: User, startExamDto: StartExamDto): Promise<any> {
        let questions: Question[] = [];
        let durationMinutes = 0;
        let passPercentage = 70;
        let quiz: Quiz | undefined = undefined;

        if (startExamDto.questionIds && startExamDto.questionIds.length > 0) {
            questions = await this.questionRepository.find({
                where: { id: In(startExamDto.questionIds) },
                relations: ['options', 'topicObj'],
            });
            questions = this.shuffleArray(questions);
            durationMinutes = 0;
            startExamDto.mode = ExamMode.PRACTICE;
        } else if (startExamDto.quizId) {
            quiz = await this.quizzesService.findOne(startExamDto.quizId);

            let allQuestions: Question[] = [];
            if (quiz.topic) {
                allQuestions = await this.questionsService.findByTopic(
                    quiz.topic.name,
                );
            } else {
                const result = await this.questionsService.findAll(1, 10000);
                allQuestions = result.data;
            }

            const attemptedStats = await this.userAnswersRepository
                .createQueryBuilder('ua')
                .leftJoin('ua.examSession', 'session')
                .where('session.userId = :userId', { userId: user.id })
                .select('ua.questionId', 'uaQuestionId')
                .distinct(true)
                .getRawMany<{ uaQuestionId: number }>();

            const attemptedSet = new Set(
                attemptedStats.map((s) => s.uaQuestionId),
            );

            const unattemptedQuestions = allQuestions.filter(
                (q) => !attemptedSet.has(q.id),
            );
            const attemptedQuestions = allQuestions.filter((q) =>
                attemptedSet.has(q.id),
            );

            this.shuffleArray(unattemptedQuestions);
            this.shuffleArray(attemptedQuestions);

            const targetCount = quiz.questionCount || 10;

            if (unattemptedQuestions.length >= targetCount) {
                questions = unattemptedQuestions.slice(0, targetCount);
            } else {
                const neededMore = targetCount - unattemptedQuestions.length;
                questions = [
                    ...unattemptedQuestions,
                    ...attemptedQuestions.slice(0, neededMore),
                ];
            }

            questions = this.shuffleArray(questions);
            durationMinutes = quiz.durationMinutes;
            passPercentage = quiz.passPercentage;
        } else {
            if (startExamDto.topic) {
                questions = await this.questionsService.findByTopic(
                    startExamDto.topic,
                );
            } else {
                const result = await this.questionsService.findAll(1, 10000);
                questions = result.data;
            }

            questions = this.shuffleArray(questions);

            if (
                startExamDto.questionCount &&
                questions.length > startExamDto.questionCount
            ) {
                questions = questions.slice(0, startExamDto.questionCount);
            }

            durationMinutes = startExamDto.mode === ExamMode.EXAM ? 130 : 0;
        }

        const session = this.examSessionsRepository.create({
            user,
            quiz,
            mode: startExamDto.mode,
            status: ExamStatus.IN_PROGRESS,
            startTime: new Date(),
            totalQuestions: questions.length,
            durationMinutes,
            passPercentage,
        });
        const savedSession = await this.examSessionsRepository.save(session);

        const sanitizedQuestions = questions.map((q) => {
            if (startExamDto.mode === ExamMode.PRACTICE) {
                return q;
            } else {
                return {
                    ...q,
                    explanation: undefined,
                    options: q.options.map((o) => ({
                        id: o.id,
                        content: o.content,
                    })),
                };
            }
        });

        return {
            sessionId: savedSession.id,
            mode: savedSession.mode,
            durationMinutes: savedSession.durationMinutes,
            questions: sanitizedQuestions,
        };
    }

    async submitExam(
        sessionId: number,
        submitExamDto: SubmitExamDto,
        user: User,
    ): Promise<ExamSession> {
        const session = await this.examSessionsRepository.findOne({
            where: { id: sessionId, user: { id: user.id } },
        });

        if (!session) {
            throw new NotFoundException('Session not found');
        }

        if (session.status === ExamStatus.COMPLETED) {
            return session;
        }

        let score = 0;
        const userAnswers: UserAnswer[] = [];

        for (const answer of submitExamDto.answers) {
            const question = await this.questionsService.findOne(
                answer.questionId,
            );
            if (!question) continue;

            let selectedOption = null;
            let isCorrect = false;

            if (answer.selectedOptionId) {
                selectedOption = question.options.find(
                    (o) => o.id === answer.selectedOptionId,
                );
                isCorrect = selectedOption ? selectedOption.isCorrect : false;
            }

            if (isCorrect) {
                score++;
            }

            const userAnswer = this.userAnswersRepository.create({
                examSession: session,
                question: question,
                ...(selectedOption && { selectedOption: selectedOption }),
                isCorrect: isCorrect,
            });
            userAnswers.push(userAnswer);

            await this.analyticsService.updateLearningProgress(
                user,
                question.id,
                isCorrect,
            );
        }

        await this.userAnswersRepository.save(userAnswers);

        session.score = score;
        session.status = ExamStatus.COMPLETED;
        session.endTime = new Date();

        return this.examSessionsRepository.save(session);
    }

    async findOne(id: number, user: User): Promise<ExamSession> {
        const session = await this.examSessionsRepository.findOne({
            where: { id, user: { id: user.id } },
            relations: [
                'userAnswers',
                'userAnswers.question',
                'userAnswers.selectedOption',
                'userAnswers.question.options',
            ],
        });

        if (!session) {
            throw new NotFoundException('Exam session not found');
        }

        return session;
    }

    async getHistory(user: User): Promise<ExamSession[]> {
        return this.examSessionsRepository.find({
            where: {
                user: { id: user.id },
                status: ExamStatus.COMPLETED,
            },
            order: { endTime: 'DESC' },
            relations: ['quiz'],
        });
    }

    async deleteSession(id: number, user: User): Promise<void> {
        const session = await this.examSessionsRepository.findOne({
            where: { id },
            relations: ['user'],
        });

        if (!session) {
            throw new NotFoundException('Session not found');
        }

        if (session.user.id !== user.id) {
            throw new ForbiddenException(
                'You can only delete your own sessions',
            );
        }

        await this.examSessionsRepository.remove(session);
    }
}
