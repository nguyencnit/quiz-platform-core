import {
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bookmark } from './entities/bookmark.entity';
import { User } from '../users/entities/user.entity';
import { QuestionsService } from '../questions/questions.service';

@Injectable()
export class BookmarksService {
    constructor(
        @InjectRepository(Bookmark)
        private bookmarksRepository: Repository<Bookmark>,
        private questionsService: QuestionsService,
    ) {}

    async create(user: User, questionId: number) {
        const question = await this.questionsService.findOne(questionId);
        if (!question) {
            throw new NotFoundException('Question not found');
        }

        const existingBookmark = await this.bookmarksRepository.findOne({
            where: { user: { id: user.id }, question: { id: questionId } },
        });

        if (existingBookmark) {
            throw new ConflictException('Bookmark already exists');
        }

        const bookmark = this.bookmarksRepository.create({
            user,
            question,
        });

        return this.bookmarksRepository.save(bookmark);
    }

    async findAll(user: User) {
        return this.bookmarksRepository.find({
            where: { user: { id: user.id } },
            relations: ['question', 'question.options'],
        });
    }

    async remove(user: User, questionId: number) {
        const bookmark = await this.bookmarksRepository.findOne({
            where: { user: { id: user.id }, question: { id: questionId } },
        });

        if (!bookmark) {
            throw new NotFoundException('Bookmark not found');
        }

        return this.bookmarksRepository.remove(bookmark);
    }

    async checkStatus(user: User, questionId: number) {
        const count = await this.bookmarksRepository.count({
            where: { user: { id: user.id }, question: { id: questionId } },
        });
        return { isBookmarked: count > 0 };
    }
}
