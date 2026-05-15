import { Body, Controller, Get, Post, UseGuards, Request, Query } from '@nestjs/common';
import { LinksService } from './links.service';
import { CreateLinkDto } from './dto/create-link.dto';
import { GetLinksFiltersDto } from './dto/get-links-filters.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiKeyAuthGuard } from '../auth/guards/apikey-auth.guard';

@Controller('links')
export class LinksController {
    constructor(
        private readonly linksService: LinksService
    ){}

    @UseGuards(JwtAuthGuard)
    @Post()
    create(
        @Request() req: any,
        @Body() body: CreateLinkDto,
    ){
        return this.linksService.create(req.user.id, body);
    }

    @UseGuards(JwtAuthGuard)
    @Get('byId')
    getById(
        @Query("id") linkId: string
    ){
        return this.linksService.getById(linkId);
    }

    @UseGuards(ApiKeyAuthGuard)
    @Get('info')
    getLinkInfo(
        @Query("id") linkId: string
    ){
        return this.linksService.getLinkInfo(linkId);
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    getAll(
        @Request() req: any,
        @Query() filters: GetLinksFiltersDto,
    ){
        return this.linksService.getAll(req.user.id, filters);
    }
}
