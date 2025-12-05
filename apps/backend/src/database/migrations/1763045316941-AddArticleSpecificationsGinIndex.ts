import { MigrationInterface, QueryRunner } from "typeorm";

export class AddArticleSpecificationsGinIndex1763045316941 implements MigrationInterface {
    name = 'AddArticleSpecificationsGinIndex1763045316941'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Index GIN principal sur toute la colonne JSONB specifications
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS idx_article_specifications_gin 
            ON article USING GIN (specifications)
        `);
        
        // Index GIN spécialisé pour les données TecDoc (recherche fréquente)
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS idx_article_tecdoc_gin 
            ON article USING GIN ((specifications->'tecdoc'))
        `);
        
        // Index GIN pour la compatibilité véhicules (recherche par type de véhicule)
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS idx_article_compatibility_gin 
            ON article USING GIN ((specifications->'compatibility'))
        `);
        
        // Index GIN pour les références (recherche par numéros OE, cross-références)
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS idx_article_references_gin 
            ON article USING GIN ((specifications->'references'))
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Supprimer tous les index créés
        await queryRunner.query(`DROP INDEX IF EXISTS idx_article_specifications_gin`);
        await queryRunner.query(`DROP INDEX IF EXISTS idx_article_tecdoc_gin`);
        await queryRunner.query(`DROP INDEX IF EXISTS idx_article_compatibility_gin`);
        await queryRunner.query(`DROP INDEX IF EXISTS idx_article_references_gin`);
    }

}
