import {
    ForbiddenException,
    Injectable,
    NotFoundException,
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
    ) {}

    // Helper function to shuffle array (Fisher-Yates algorithm)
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

        // Case 0: Start with specific question IDs (Custom Practice / Unattempted)
        if (startExamDto.questionIds && startExamDto.questionIds.length > 0) {
            questions = await this.questionRepository.find({
                where: { id: In(startExamDto.questionIds) },
                relations: ['options', 'topicObj'],
            });
            // Shuffle specific questions too
            questions = this.shuffleArray(questions);

            durationMinutes = 0;
            startExamDto.mode = ExamMode.PRACTICE;
        }
        // Case 1: Start from a specific Quiz configuration (SMART SELECTION LOGIC)
        else if (startExamDto.quizId) {
            quiz = await this.quizzesService.findOne(startExamDto.quizId);

            // 1. Get all available questions for this quiz's topic
            let allQuestions: Question[] = [];
            if (quiz.topic) {
                allQuestions = await this.questionsService.findByTopic(
                    quiz.topic.name,
                );
            } else {
                allQuestions = await this.questionsService.findAll();
            }

            // 2. Get IDs of questions user has already attempted
            const attemptedStats = await this.userAnswersRepository
                .createQueryBuilder('ua')
                .leftJoin('ua.examSession', 'session')
                .where('session.userId = :userId', { userId: user.id })
                .select('ua.questionId', 'userAnswerQuestionId')
                .distinct(true)
                .getRawMany<{ userAnswerQuestionId: number }>();

            const attemptedSet = new Set(
                attemptedStats.map((s) => s.userAnswerQuestionId),
            );

            // 3. Separate into Unattempted and Attempted pools
            const unattemptedQuestions = allQuestions.filter(
                (q) => !attemptedSet.has(q.id),
            );
            const attemptedQuestions = allQuestions.filter((q) =>
                attemptedSet.has(q.id),
            );

            // 4. Shuffle both pools
            this.shuffleArray(unattemptedQuestions);
            this.shuffleArray(attemptedQuestions);

            // 5. Select questions: Prioritize Unattempted -> Then fill with Attempted
            const targetCount = quiz.questionCount || 10;

            if (unattemptedQuestions.length >= targetCount) {
                // If we have enough new questions, just take them
                questions = unattemptedQuestions.slice(0, targetCount);
            } else {
                // If not enough new questions, take all new ones + fill rest with old ones
                const neededMore = targetCount - unattemptedQuestions.length;
                questions = [
                    ...unattemptedQuestions,
                    ...attemptedQuestions.slice(0, neededMore),
                ];
            }

            // 6. Final shuffle so new/old questions are mixed
            questions = this.shuffleArray(questions);

            durationMinutes = quiz.durationMinutes;
            passPercentage = quiz.passPercentage;
        }
        // Case 2: Legacy/Custom Start (Simple Shuffle)
        else {
            if (startExamDto.topic) {
                questions = await this.questionsService.findByTopic(
                    startExamDto.topic,
                );
            } else {
                questions = await this.questionsService.findAll();
            }

            // Shuffle before slicing
            questions = this.shuffleArray(questions);

            if (
                startExamDto.questionCount &&
                questions.length > startExamDto.questionCount
            ) {
                questions = questions.slice(0, startExamDto.questionCount);
            }

            durationMinutes = startExamDto.mode === ExamMode.EXAM ? 130 : 0;
        }

        const sessionData = {
            user,
            quiz,
            mode: startExamDto.mode,
            status: ExamStatus.IN_PROGRESS,
            startTime: new Date(),
            totalQuestions: questions.length,
            durationMinutes,
            passPercentage,
        };

        const session = this.examSessionsRepository.create(sessionData);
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

            // Handle skipped questions (selectedOptionId is null)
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
                isCorrect: isCorrect,
                ...(selectedOption && { selectedOption: selectedOption }),
            });
            userAnswers.push(userAnswer);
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
