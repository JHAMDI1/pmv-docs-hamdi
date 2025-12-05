import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { DiagnosticsService } from './diagnostics.service.js';

@ApiTags('Diagnostics')
@Controller('diagnostics')
export class DiagnosticsController {
  constructor(private readonly svc: DiagnosticsService) {}

    @Get('health')
  @ApiOperation({ summary: 'Get application health status' })
  health() {
    return this.svc.health();
  }

    @Get('pg-counts')
  @ApiOperation({ summary: 'Get table counts from PostgreSQL' })
  getPgCounts() {
    return this.svc.getPgCounts();
  }

    @Get('pg-sample-linkage')
  @ApiOperation({ summary: 'Get a sample of vehicle linkages from PostgreSQL' })
  getPgSampleLinkage() {
    return this.svc.getPgSampleLinkage();
  }

    @Get('pg-sample-article')
  @ApiOperation({ summary: 'Get a sample of articles from PostgreSQL' })
  getPgSampleArticle() {
    return this.svc.getPgSampleArticle();
  }

    @Get('search-health')
  @ApiOperation({ summary: 'Get search engine health status' })
  @ApiQuery({ name: 'term', required: false, description: 'A sample term to test search performance' })
  getSearchHealth(@Query('term') term?: string) {
    return this.svc.getSearchHealth(term ?? 'ABC');
  }

    @Get('consistency-report')
  @ApiOperation({ summary: 'Get a report on data consistency' })
  getConsistencyReport() {
    return this.svc.getConsistencyReport();
  }

    @Get('etl-metrics')
  @ApiOperation({ summary: 'Get ETL performance metrics' })
  getEtlMetrics() {
    return this.svc.getEtlMetrics();
  }
}
