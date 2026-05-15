import { Controller, Delete, Get, Param, Request, Query, UseGuards, Body, Post, Patch, UseInterceptors, UploadedFile } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { User } from '@prisma/client';
import { FileInterceptor } from '@nestjs/platform-express';
import { GetSellerFiltersDto, GetUsersFiltersDto, UpdateAcquirerDto } from './dto/user.dto';
import { CreateAccountDto } from '../auth/dto/register.dto';

@UseGuards(JwtAuthGuard)
@Controller('user')
export class UserController {
    constructor(
        private readonly userService: UserService
    ){}

    @Post('createSubSeller')
    createSubSeller(
        @Request() req: any,
        @Body() body: CreateAccountDto
    ){
        return this.userService.createCoOrSubSeller(req.user.id, body);
    }

    @Patch('updatePassword')
    updatePassword(
        @Request() req: any,
        @Query('newPassword') newPassword: string,
        @Query('oldPassword') oldPassword: string,
    ){
        return this.userService.updatePassword(req.user.id, newPassword, oldPassword);
    }

    @Get('byId')
    getUserById(
        @Request() req: any,
        @Query('userId') userId: string
    ){
        return this.userService.getUserById(req.user.id, userId);
    }

    @Get('list')
    getSellers(
        @Request() req: any,
        @Query() query: GetSellerFiltersDto
    ){
        return this.userService.getSellers(req.user.id, query);
    }

    @Get('listSubSellers')
    getSubSellers(
        @Request() req: any,
        @Query() query: GetSellerFiltersDto
    ){
        return this.userService.getSubSellers(req.user.id, query);
    }
    
    @Get('allInfo')
    getAllUserInfo(
        @Request() req: any,
    ){
        return this.userService.getAllUserInfo(req.user.id);
    }

    @Get('all')
    getUsers(
        @Request() req: any,
        @Query() query: GetUsersFiltersDto,
    ){
        return this.userService.getUsers(req.user.id, query);
    }

    @Get('clients')
    getUserClients(
        @Request() req: any,
        @Query('rows') rows: number,
        @Query('page') page: number
    ){
        return this.userService.getUserClients(req.user.id, rows, page);
    }

    @Post('update')
    updateUser(
        @Request() req: any,
        @Body() body: Partial<User>
    ){
        return this.userService.updateUser(req.user.id, body);
    }

    @Post('updateAcquirer')
    updateAcquirer(
        @Request() req: any,
        @Body() body: UpdateAcquirerDto
    ){
        return this.userService.updateAcquirer(req.user.id, body);
    }

    @Post('updateBanner')
    @Post()
    @UseInterceptors(FileInterceptor("file"))
    updateBanner(
        @Request() req: any,
        @UploadedFile() file?: Express.Multer.File
    ){
        return this.userService.updateBanner(req.user.id, file);
    }

    @Get('getBanner')
    getBanner(
        @Request() req: any,
    ){
        return this.userService.getBanner(req.user.id);
    }

    @Post('updateProfilePic')
    @Post()
    @UseInterceptors(FileInterceptor("file"))
    updateProfilePic(
        @Request() req: any,
        @UploadedFile() file?: Express.Multer.File
    ){
        return this.userService.updateProfilePic(req.user.id, file);
    }

    @Get('getProfilePic')
    getProfilePic(
        @Request() req: any,
    ){
        return this.userService.getProfilePic(req.user.id);
    }

    @Delete()
    softDelete(
        @Param() userId: string
    ){
        return this.userService.softDelete(userId);
    }
}

