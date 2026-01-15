import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Quiz } from './entities/quiz.entity';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';

@Injectable()
export class QuizzesService {
  constructor(
    @InjectRepository(Quiz)
    private quizzesRepository: Repository<Quiz>,
  ) {}

  async create(createQuizDto: CreateQuizDto): Promise<Quiz> {
    const quiz = this.quizzesRepository.create(createQuizDto);
    return this.quizzesRepository.save(quiz);
  }

  async findAll(topicId?: number, search?: string): Promise<Quiz[]> {
    const whereCondition: any = { isActive: true };
    
    if (topicId) {
        whereCondition.topic = { id: topicId };
    }

    if (search) {
        whereCondition.title = Like(`%${search}%`);
    }

    return this.quizzesRepository.find({ 
        where: whereCondition,
        relations: ['topic'] 
    });
  }

  async findOne(id: number): Promise<Quiz> {
    const quiz = await this.quizzesRepository.findOne({ 
        where: { id },
        relations: ['topic']
    });
    if (!quiz) {
        throw new NotFoundException('Quiz not found');
    }
    return quiz;
  }

  async update(id: number, updateQuizDto: UpdateQuizDto): Promise<Quiz> {
      const quiz = await this.findOne(id);
      this.quizzesRepository.merge(quiz, updateQuizDto);
      return this.quizzesRepository.save(quiz);
  }

  async remove(id: number): Promise<void> {
      const quiz = await this.quizzesRepository.findOne({ where: { id } });
      if (!quiz) {
          throw new NotFoundException('Quiz not found');
      }
      quiz.isActive = false;
      await this.quizzesRepository.save(quiz);
  }
}