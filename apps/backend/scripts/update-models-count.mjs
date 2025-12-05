import pkg from 'pg';
const { Client } = pkg;

async function updateModelsCount() {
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

        console.log('🔄 Updating modelsCount for all manufacturers...');

        // Update modelsCount based on actual model count
        const result = await client.query(`
            UPDATE manufacturer m
            SET "modelsCount" = (
                SELECT COUNT(*)
                FROM pmv_model pm
                WHERE pm."manufacturerId" = m.id
            )
        `);

        console.log(`✅ Updated ${result.rowCount} manufacturers.\n`);

        // Verify the update
        const verification = await client.query(`
            SELECT COUNT(*) as total
            FROM manufacturer
            WHERE "modelsCount" > 0
        `);

        console.log(`✅ Manufacturers with models: ${verification.rows[0].total}`);

        // Show top manufacturers
        const top = await client.query(`
            SELECT name, "modelsCount"
            FROM manufacturer
            WHERE "modelsCount" > 0
            ORDER BY "modelsCount" DESC
            LIMIT 10
        `);

        console.log('\n🏆 Top 10 manufacturers by model count:');
        top.rows.forEach(row => {
            console.log(`  - ${row.name}: ${row.modelsCount} models`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await client.end();
    }
}

updateModelsCount();
