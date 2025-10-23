import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Req, BadRequestException } from '@nestjs/common';
import { PositionsService } from './position.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('positons')
export class PositionsAliasController {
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
    if (!req || !req.user) throw new BadRequestException('Authenticated user information is missing');
    const userId = typeof req.user.id !== 'undefined' ? req.user.id : req.user.userId;
    return this.positionsService.createPosition(body.position_code, body.position_name, userId);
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
