import { Module } from '@nestjs/common';
import { PositionsController } from './position.controller';
import { PositionsService } from './position.service';
import { PositionsAliasController } from './position.alias.controller';
import { DatabaseService } from '../database/database.service';

@Module({
  imports: [],
  controllers: [PositionsController, PositionsAliasController],
  providers: [PositionsService, DatabaseService],
  exports: [PositionsService],
})
export class PositionsModule {}