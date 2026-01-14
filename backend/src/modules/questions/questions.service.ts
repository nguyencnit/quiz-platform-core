import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Question } from './entities/question.entity';
import { CreateQuestionDto } from './dto/create-question.dto';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectRepository(Question)
    private questionsRepository: Repository<Question>,
  ) {}

  async create(createQuestionDto: CreateQuestionDto): Promise<Question> {
    const question = this.questionsRepository.create(createQuestionDto);
    return this.questionsRepository.save(question);
  }

  async findAll(): Promise<Question[]> {
    return this.questionsRepository.find({ relations: ['options'] });
  }

  async findOne(id: number): Promise<Question | null> {
    return this.questionsRepository.findOne({
      where: { id },
      relations: ['options'],
    });
  }

  async findByTopic(topic: string): Promise<Question[]> {
    return this.questionsRepository.find({
      where: { topic },
      relations: ['options'],
    });
  }
}