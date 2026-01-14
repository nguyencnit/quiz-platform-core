import {
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Request,
    UseGuards,
} from '@nestjs/common';
import { BookmarksService } from './bookmarks.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('bookmarks')
@UseGuards(JwtAuthGuard)
export class BookmarksController {
    constructor(private readonly bookmarksService: BookmarksService) {}

    @Post(':questionId')
    create(@Request() req: any, @Param('questionId') questionId: string) {
        return this.bookmarksService.create(req.user, +questionId);
    }

    @Get()
    findAll(@Request() req: any) {
        return this.bookmarksService.findAll(req.user);
    }

    @Get(':questionId/status')
    checkStatus(@Request() req: any, @Param('questionId') questionId: string) {
        return this.bookmarksService.checkStatus(req.user, +questionId);
    }

    @Delete(':questionId')
    remove(@Request() req: any, @Param('questionId') questionId: string) {
        return this.bookmarksService.remove(req.user, +questionId);
    }
}
