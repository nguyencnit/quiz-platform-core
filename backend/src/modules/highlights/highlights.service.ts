import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { QuestionHighlight } from '../questions/entities/question-highlight.entity';
import { CreateHighlightDto } from './dto/create-highlight.dto';
import { User, UserRole } from '../users/entities/user.entity';
import { Question } from '../questions/entities/question.entity';
import { Option } from '../questions/entities/option.entity';

@Injectable()
export class HighlightsService {
    constructor(
        @InjectRepository(QuestionHighlight)
        private highlightsRepository: Repository<QuestionHighlight>,
        @InjectRepository(Question)
        private questionRepository: Repository<Question>,
        @InjectRepository(Option)
        private optionRepository: Repository<Option>,
    ) {}

    async create(
        user: User,
        createHighlightDto: CreateHighlightDto,
    ): Promise<QuestionHighlight> {
        const { questionId, optionId, isGlobal, ...data } = createHighlightDto;

        if (isGlobal && user.role !== UserRole.ADMIN) {
            throw new ForbiddenException(
                'Only admins can create global highlights',
            );
        }

        const question = await this.questionRepository.findOne({
            where: { id: questionId },
        });
        if (!question) throw new NotFoundException('Question not found');

        let option = null;
        if (optionId) {
            option = await this.optionRepository.findOne({
                where: { id: optionId },
            });
            if (!option) throw new NotFoundException('Option not found');
        }

        const highlight = this.highlightsRepository.create({
            ...data,
            ...(!isGlobal && { user: user }),
            question,
            option: option || undefined,
            color: data.color || (isGlobal ? 'green' : 'yellow'),
        });

        return this.highlightsRepository.save(highlight);
    }

    async findAllByQuestion(
        user: User,
        questionId: number,
    ): Promise<QuestionHighlight[]> {
        return this.highlightsRepository.find({
            where: [
                { question: { id: questionId }, user: { id: user.id } },
                { question: { id: questionId }, user: IsNull() },
            ],
            relations: ['option'],
        });
    }

    async remove(user: User, id: number): Promise<void> {
        const highlight = await this.highlightsRepository.findOne({
            where: { id },
            relations: ['user'],
        });

        if (!highlight) throw new NotFoundException('Highlight not found');

        if (highlight.user && highlight.user.id !== user.id) {
            throw new ForbiddenException(
                "Cannot delete other user's highlight",
            );
        }

        if (!highlight.user && user.role !== UserRole.ADMIN) {
            throw new ForbiddenException(
                'Only admins can delete global highlights',
            );
        }

        await this.highlightsRepository.remove(highlight);
    }
}
