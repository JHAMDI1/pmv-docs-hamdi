import pkg from 'pg';
const { Client } = pkg;

async function fixModelsCountType() {
    const client = new Client({
        host: 'localhost',
        port: 5434,
        user: 'pmvapp',
        password: 'P@ssw0rd!2025',
        database: 'pmv_docs',
    });

    try {
        await client.connect();
        console.log('✅ Database connected.\n');

        console.log('🔄 Step 1: Converting modelsCount from DECIMAL to INTEGER...');
        await client.query(`
            ALTER TABLE manufacturer 
            ALTER COLUMN "modelsCount" TYPE INTEGER USING "modelsCount"::integer
        `);
        console.log('✅ Column type converted to INTEGER.\n');

        console.log('🔄 Step 2: Recalculating modelsCount for all manufacturers...');
        const result = await client.query(`
            UPDATE manufacturer m
            SET "modelsCount" = (
                SELECT COUNT(*)::integer
                FROM pmv_model pm
                WHERE pm."manufacturerId" = m.id
            )
        `);
        console.log(`✅ Updated ${result.rowCount} manufacturers.\n`);

        // Verify
        const verification = await client.query(`
            SELECT COUNT(*) as total
            FROM manufacturer
            WHERE "modelsCount" > 0
        `);
        console.log(`✅ Manufacturers with models: ${verification.rows[0].total}`);

        // Show sample with correct type
        const sample = await client.query(`
            SELECT name, "modelsCount", pg_typeof("modelsCount") as type
            FROM manufacturer
            WHERE "modelsCount" > 0
            ORDER BY "modelsCount" DESC
            LIMIT 5
        `);

        console.log('\n📊 Sample manufacturers (with correct type):');
        sample.rows.forEach(row => {
            console.log(`  - ${row.name}: ${row.modelscount} models (type: ${row.type})`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await client.end();
    }
}

fixModelsCountType();
