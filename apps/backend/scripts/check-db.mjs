import pkg from 'pg';
const { Client } = pkg;

async function checkData() {
    const client = new Client({
        host: 'localhost',
        port: 5434,
        user: 'pmvapp',
        password: 'P@ssw0rd!2025',
        database: 'pmv_docs',
    });

    try {
        await client.connect();
        console.log('✅ Database connected (port 5434).\n');

        // 1. Total manufacturers
        const totalManu = await client.query('SELECT COUNT(*) FROM manufacturer');
        console.log(`📊 Total Manufacturers: ${totalManu.rows[0].count}`);

        // 2. Manufacturers with modelsCount > 0
        const manuWithModels = await client.query('SELECT COUNT(*) FROM manufacturer WHERE "modelsCount" > 0');
        console.log(`✅ Manufacturers with modelsCount > 0: ${manuWithModels.rows[0].count}`);

        // 3. Total models
        const totalModels = await client.query('SELECT COUNT(*) FROM pmv_model');
        console.log(`📦 Total Models in DB: ${totalModels.rows[0].count}\n`);

        // 4. Sample manufacturers with their actual modelsCount
        const samples = await client.query(`
            SELECT id, name, "modelsCount" 
            FROM manufacturer 
            ORDER BY "modelsCount" DESC 
            LIMIT 10
        `);

        console.log('🔍 Top 10 manufacturers by modelsCount:');
        samples.rows.forEach(row => {
            console.log(`  - ${row.name} (ID: ${row.id}): ${row.modelsCount} models`);
        });

        // 5. Verify actual model count vs modelsCount field
        console.log('\n🔍 Checking actual models in DB vs modelsCount field:');
        const verification = await client.query(`
            SELECT 
                m.id,
                m.name,
                m."modelsCount" as stored_count,
                COUNT(pm.id) as actual_count
            FROM manufacturer m
            LEFT JOIN pmv_model pm ON pm."manufacturerId" = m.id
            GROUP BY m.id, m.name, m."modelsCount"
            HAVING m."modelsCount" > 0 OR COUNT(pm.id) > 0
            LIMIT 5
        `);

        verification.rows.forEach(row => {
            const mismatch = row.stored_count != row.actual_count ? '⚠️ MISMATCH!' : '✅';
            console.log(`  ${mismatch} ${row.name}: stored=${row.stored_count}, actual=${row.actual_count}`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await client.end();
    }
}

checkData();
