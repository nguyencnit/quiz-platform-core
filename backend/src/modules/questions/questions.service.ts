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
        return this.questionsRepository.find({
            relations: ['options', 'topicObj'],
        });
    }

    async findOne(id: number): Promise<Question | null> {
        return this.questionsRepository.findOne({
            where: { id },
            relations: ['options', 'topicObj'],
        });
    }

    async findByTopic(topicName: string): Promise<Question[]> {
        return this.questionsRepository.find({
            where: [{ topic: topicName }, { topicObj: { name: topicName } }],
            relations: ['options', 'topicObj'],
        });
    }

    // async findByTopicId(topicId: number): Promise<Question[]> {
    //     return this.questionsRepository
    //         .createQueryBuilder('question')
    //         .leftJoinAndSelect('question.options', 'options')
    //         .leftJoinAndSelect('question.topicObj', 'topicObj')
    //         .where('topicObj.id = :topicId', { topicId })
    //         .getMany();
    // }
}
