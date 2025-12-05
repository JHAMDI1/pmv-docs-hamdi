import { Controller, Post, Get, Query, Logger, UseGuards } from '@nestjs/common';
import { EtlService } from './etl.service.js';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth-local/guards/jwt-auth.guard.js';
import { Roles } from '../roles/roles.decorator.js';
import { RolesGuard } from '../roles/roles.guard.js';
import { RoleCodeEnum } from '../roles/roles.enum.js';

@ApiTags('ETL')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleCodeEnum.SUPERADMIN)
@Controller('etl')
export class EtlController {
  private readonly logger = new Logger(EtlController.name);

  constructor(private readonly etlService: EtlService) {}

  /**
   * Lancement d'un processus ETL complet (placeholder)
   */
  @Post('run/full')
  @ApiOperation({ summary: '[ADMIN] Run a full ETL process from a new data source' })
  async runFullMigration() {
    this.logger.log('🚀 Lancement du processus ETL complet...');
    try {
      const results = await this.etlService.runFullMigration();
      return {
        success: true,
        message: 'Processus ETL complet terminé',
        results,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('❌ Erreur durant le processus ETL:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Récupération des métriques en temps réel
   */
  @Get('metrics')
  @ApiOperation({ summary: '[ADMIN] Get real-time ETL metrics' })
  async getMetrics() {
    try {
      const metrics = this.etlService.getMetrics();
      return {
        success: true,
        metrics,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Réinitialiser un checkpoint ETL
   */
  @Post('checkpoint/reset')
  @ApiOperation({ summary: '[ADMIN] Reset an ETL checkpoint' })
  async resetCheckpoint(@Query('table') tableName: string) {
    if (!tableName) {
      return { success: false, error: 'Le paramètre \`table\` est requis', timestamp: new Date().toISOString() };
    }
    try {
      const res = await this.etlService.resetCheckpoint(tableName);
      return { success: true, ...res, timestamp: new Date().toISOString() };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Erreur inconnue', timestamp: new Date().toISOString() };
    }
  }
}

