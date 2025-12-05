import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { SearchService } from './search.service.js';
import { JwtAuthGuard } from '../auth-local/guards/jwt-auth.guard.js';
import { Roles } from '../roles/roles.decorator.js';
import { RolesGuard } from '../roles/roles.guard.js';
import { RoleCodeEnum } from '../roles/roles.enum.js';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly svc: SearchService) { }

  @Get('health')
  @ApiOperation({ summary: 'Check search engine health' })
  health() {
    return this.svc.health();
  }

  @Post('ensure-index')
  // @ApiBearerAuth()
  @ApiOperation({ summary: '[ADMIN] Ensure the search index exists' })
  @ApiResponse({ status: 201, description: 'Index and alias are ready.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  // @Roles(RoleCodeEnum.SUPERADMIN)
  // @UseGuards(JwtAuthGuard, RolesGuard)
  ensureIndex() {
    return this.svc.ensureIndex();
  }

  @Get()
  @ApiOperation({ summary: 'Perform a full-text search for articles' })
  @ApiQuery({ name: 'q', description: 'Search query', example: 'brake pad' })
  @ApiQuery({ name: 'supplierId', required: false, description: 'Filter by supplier ID', example: 1 })
  @ApiQuery({ name: 'category', required: false, description: 'Filter by category name' })
  @ApiQuery({ name: 'modelId', required: false, description: 'Filter by vehicle model ID', example: 1 })
  @ApiQuery({ name: 'manufacturerId', required: false, description: 'Filter by vehicle manufacturer ID', example: 1 })
  @ApiQuery({ name: 'from', required: false, description: 'Pagination offset' })
  @ApiQuery({ name: 'size', required: false, description: 'Pagination size' })
  getSearch(
    @Query('q') q: string,
    @Query('supplierId') supplierId?: string,
    @Query('category') category?: string,
    @Query('modelId') modelId?: string,
    @Query('manufacturerId') manufacturerId?: string,
    @Query('from') from?: string,
    @Query('size') size?: string,
  ) {
    return this.svc.search(q || '', {
      supplierId: supplierId ? Number(supplierId) : undefined,
      category: category || undefined,
      modelId: modelId ? Number(modelId) : undefined,
      manufacturerId: manufacturerId ? Number(manufacturerId) : undefined,
      from: from ? Number(from) : undefined,
      size: size ? Number(size) : undefined,
    });
  }

  @Get('suggest')
  @ApiOperation({ summary: 'Get search suggestions (autocomplete)' })
  @ApiQuery({ name: 'q', description: 'Partial search query' })
  suggest(@Query('q') q: string) {
    return this.svc.suggest(q || '');
  }

  @Post('bulk')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[ADMIN] Trigger a bulk indexing of articles' })
  @ApiResponse({ status: 201, description: 'Bulk indexing process started.' })
  @Roles(RoleCodeEnum.SUPERADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  bulk(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const l = limit ? Number(limit) : 1000;
    const o = offset ? Number(offset) : 0;
    return this.svc.bulkIndex(l, o);
  }

  @Post('bulk-index-by-id')
  // @ApiBearerAuth()
  @ApiOperation({ summary: '[ADMIN] Trigger a bulk indexing of articles by ID range' })
  @ApiResponse({ status: 201, description: 'Bulk indexing process started.' })
  // @Roles(RoleCodeEnum.SUPERADMIN)
  // @UseGuards(JwtAuthGuard, RolesGuard)
  bulkById(
    @Query('batch') batch?: string,
    @Query('lastId') lastId?: string,
  ) {
    const b = batch ? Number(batch) : 10000;
    const id = lastId ? Number(lastId) : 0;
    return this.svc.bulkIndexById(b, id);
  }

  @Post('process-outbox')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[ADMIN] Process the outbox for incremental updates' })
  @ApiResponse({ status: 201, description: 'Outbox processing finished.' })
  @Roles(RoleCodeEnum.SUPERADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  processOutbox(@Query('limit') limit?: string) {
    const l = limit ? Number(limit) : 1000;
    return this.svc.processOutbox(l);
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Get search performance metrics' })
  metrics() {
    return this.svc.getMetrics();
  }

  @Post('create-index')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[ADMIN] Create a new index' })
  @ApiResponse({ status: 201, description: 'Index created.' })
  @Roles(RoleCodeEnum.SUPERADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  createIndex(@Query('name') name?: string) {
    if (!name) return { ok: false, error: 'name required' } as any;
    return this.svc.createIndexNamed(name);
  }

  @Post('reindex-to')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[ADMIN] Reindex data to a new index' })
  @ApiResponse({ status: 201, description: 'Reindexing process started.' })
  @Roles(RoleCodeEnum.SUPERADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  reindexTo(@Query('name') name?: string, @Query('wait') wait?: string) {
    if (!name) return { ok: false, error: 'name required' } as any;
    const w = wait ? wait === 'true' || wait === '1' : true;
    return this.svc.reindexTo(name, w);
  }

  @Post('alias-swap')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[ADMIN] Swap the main alias to a new index' })
  @ApiResponse({ status: 201, description: 'Alias swapped.' })
  @Roles(RoleCodeEnum.SUPERADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  aliasSwap(@Query('name') name?: string) {
    if (!name) return { ok: false, error: 'name required' } as any;
    return this.svc.aliasSwap(name);
  }
}
