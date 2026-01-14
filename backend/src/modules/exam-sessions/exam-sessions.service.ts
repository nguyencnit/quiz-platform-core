import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExamSession, ExamStatus, ExamMode } from './entities/exam-session.entity';
import { UserAnswer } from './entities/user-answer.entity';
import { StartExamDto } from './dto/start-exam.dto';
import { SubmitExamDto } from './dto/submit-exam.dto';
import { User } from '../users/entities/user.entity';
import { QuestionsService } from '../questions/questions.service';

@Injectable()
export class ExamSessionsService {
  constructor(
    @InjectRepository(ExamSession)
    private examSessionsRepository: Repository<ExamSession>,
    @InjectRepository(UserAnswer)
    private userAnswersRepository: Repository<UserAnswer>,
    private questionsService: QuestionsService,
  ) {}

  async startExam(user: User, startExamDto: StartExamDto): Promise<any> {
    // 1. Lấy danh sách câu hỏi
    let questions = [];
    if (startExamDto.topic) {
      questions = await this.questionsService.findByTopic(startExamDto.topic);
    } else {
      questions = await this.questionsService.findAll();
    }

    // Limit question count if provided
    if (startExamDto.questionCount && questions.length > startExamDto.questionCount) {
        questions = questions.slice(0, startExamDto.questionCount);
    }

    // 2. Tạo ExamSession
    const session = this.examSessionsRepository.create({
      user,
      mode: startExamDto.mode,
      status: ExamStatus.IN_PROGRESS,
      startTime: new Date(),
      totalQuestions: questions.length,
    });
    
    const savedSession = await this.examSessionsRepository.save(session);

    // 3. Xử lý dữ liệu trả về dựa trên Mode
    const sanitizedQuestions = questions.map(q => {
        if (startExamDto.mode === ExamMode.PRACTICE) {
            return q; // Return full data
        } else {
            // Exam Mode: Hide answers
            return {
                ...q,
                explanation: undefined, // Hide explanation
                options: q.options.map(o => ({ id: o.id, content: o.content })) // Hide isCorrect
            };
        }
    });

    return {
      sessionId: savedSession.id,
      mode: savedSession.mode, // Return mode so frontend knows
      questions: sanitizedQuestions,
    };
  }

  async submitExam(sessionId: number, submitExamDto: SubmitExamDto, user: User): Promise<ExamSession> {
    const session = await this.examSessionsRepository.findOne({ 
        where: { id: sessionId, user: { id: user.id } } 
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
      const question = await this.questionsService.findOne(answer.questionId);
      if (!question) continue;

      const selectedOption = question.options.find(o => o.id === answer.selectedOptionId);
      const isCorrect = selectedOption ? selectedOption.isCorrect : false;

      if (isCorrect) {
        score++; 
      }

      const userAnswer = this.userAnswersRepository.create({
        examSession: session,
        question: question,
        selectedOption: selectedOption,
        isCorrect: isCorrect,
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
          relations: ['userAnswers', 'userAnswers.question', 'userAnswers.selectedOption', 'userAnswers.question.options']
      });

      if (!session) {
          throw new NotFoundException('Exam session not found');
      }

      return session;
  }
}