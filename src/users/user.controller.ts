import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  // Get all users (protected)
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAll() {
    return this.usersService.getAll();
  }


  // Get current user (protected)
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Request() req: any) {
    return this.usersService.findByID(req.user.userId);
  }

  // Update current user (protected)
  @UseGuards(JwtAuthGuard)
  @Put('me')
  async updateMe(@Request() req: any, @Body() body: any) {
    return this.usersService.updateUser(req.user.userId, body);
  }

  // Create user (open - for demo)
  @Post()
  async create(@Body() body: { username: string; password: string; email: string }) {
    const { username, password, email } = body;
    if (!username || !password || !email) {
      return { statusCode: 400, message: 'username, password, and email are required' };
    }
    return this.usersService.createUser(username, password, email);
  }


}