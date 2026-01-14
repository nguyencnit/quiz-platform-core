import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quiz } from './entities/quiz.entity';
import { CreateQuizDto } from './dto/create-quiz.dto';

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

    async findAll(): Promise<Quiz[]> {
        return this.quizzesRepository.find({
            where: { isActive: true },
            relations: ['topic'],
        });
    }

    async findOne(id: number): Promise<Quiz> {
        const quiz = await this.quizzesRepository.findOne({
            where: { id },
            relations: ['topic'],
        });
        if (!quiz) {
            throw new NotFoundException('Quiz not found');
        }
        return quiz;
    }
}
