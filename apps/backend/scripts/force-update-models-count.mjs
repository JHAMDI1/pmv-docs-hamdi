import pkg from 'pg';
const { Client } = pkg;

async function forceUpdateModelsCount() {
    const client = new Client({
        host: 'localhost',
        port: 5434,
        user: 'pmvapp',
        password: 'P@ssw0rd!2025',
        database: 'pmv_docs',
    });

    try {
        await client.connect();
        console.log('✅ Connected to database.\n');

        // Begin transaction
        await client.query('BEGIN');
        console.log('🔄 Starting transaction...\n');

        // Update all manufacturers' modelsCount
        console.log('📊 Updating modelsCount for all manufacturers...');
        const updateResult = await client.query(`
            UPDATE manufacturer m
            SET "modelsCount" = (
                SELECT COUNT(*)::integer
                FROM pmv_model pm
                WHERE pm."manufacturerId" = m.id
            )
        `);
        console.log(`✅ Updated ${updateResult.rowCount} manufacturers.\n`);

        // Commit transaction
        await client.query('COMMIT');
        console.log('✅ Transaction committed!\n');

        // Verify BMW specifically
        const bmwCheck = await client.query(`
            SELECT id, name, "modelsCount"
            FROM manufacturer
            WHERE UPPER(name) = 'BMW'
        `);

        if (bmwCheck.rows.length > 0) {
            console.log(`🔍 BMW verification: ${bmwCheck.rows[0].modelsCount} models\n`);
        }

        // Show top 5
        const top5 = await client.query(`
            SELECT name, "modelsCount"
            FROM manufacturer
            ORDER BY "modelsCount" DESC
            LIMIT 5
        `);

        console.log('🏆 Top 5 manufacturers:');
        top5.rows.forEach((row, i) => {
            console.log(`  ${i + 1}. ${row.name}: ${row.modelsCount} models`);
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error:', error.message);
    } finally {
        await client.end();
    }
}

forceUpdateModelsCount();
