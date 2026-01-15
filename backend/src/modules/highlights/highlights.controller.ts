import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Delete,
    UseGuards,
    Request,
} from '@nestjs/common';
import { HighlightsService } from './highlights.service';
import { CreateHighlightDto } from './dto/create-highlight.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('highlights')
@UseGuards(JwtAuthGuard)
export class HighlightsController {
    constructor(private readonly highlightsService: HighlightsService) {}

    @Post()
    create(
        @Request() req: any,
        @Body() createHighlightDto: CreateHighlightDto,
    ) {
        return this.highlightsService.create(req.user, createHighlightDto);
    }

    @Get('question/:questionId')
    findAllByQuestion(
        @Request() req: any,
        @Param('questionId') questionId: string,
    ) {
        return this.highlightsService.findAllByQuestion(req.user, +questionId);
    }

    @Delete(':id')
    remove(@Request() req: any, @Param('id') id: string) {
        return this.highlightsService.remove(req.user, +id);
    }
}
