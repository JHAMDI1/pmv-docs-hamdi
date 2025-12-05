import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SearchService } from './search.service.js';
import { SearchController } from './search.controller.js';
import { OutboxProcessorService } from './outbox-processor.service.js';
import { RolesGuard } from '../roles/roles.guard.js';

@Module({
  imports: [ConfigModule],
  controllers: [SearchController],
  providers: [SearchService, OutboxProcessorService, RolesGuard],
  exports: [SearchService],
})
export class SearchModule {}
