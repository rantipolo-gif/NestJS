import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, BadRequestException, Req } from '@nestjs/common';
import { PositionsService } from './position.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('positions')
export class PositionsController {
  constructor(private readonly positionsService: PositionsService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll() {
    return this.positionsService.getAllPositions();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.positionsService.getPositionById(Number(id));
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() body: { position_code: string; position_name: string }, @Req() req: any) {
    const position_code = body.position_code;
    const position_name = body.position_name;
    if (!position_code || typeof position_code !== 'string') {
      throw new BadRequestException('position_code is required and must be a string');
    }
    if (!position_name || typeof position_name !== 'string') {
      throw new BadRequestException('position_name is required and must be a string');
    }

    const userId = typeof req.user.id !== 'undefined' ? req.user.id : req.user.userId;
    return this.positionsService.createPosition(position_code, position_name, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.positionsService.updatePosition(Number(id), body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.positionsService.deletePosition(Number(id));
  }
}