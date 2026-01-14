import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookmarksService } from './bookmarks.service';
import { BookmarksController } from './bookmarks.controller';
import { Bookmark } from './entities/bookmark.entity';
import { QuestionsModule } from '../questions/questions.module';

@Module({
    imports: [TypeOrmModule.forFeature([Bookmark]), QuestionsModule],
    controllers: [BookmarksController],
    providers: [BookmarksService],
})
export class BookmarksModule {}
