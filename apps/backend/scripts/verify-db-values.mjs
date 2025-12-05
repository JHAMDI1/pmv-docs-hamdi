import pkg from 'pg';
const { Client } = pkg;

async function checkRealData() {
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

        // Check BMW
        console.log('🔍 Checking BMW directly in database...');
        const bmwResult = await client.query(`
            SELECT id, name, "modelsCount"
            FROM manufacturer
            WHERE UPPER(name) = 'BMW'
        `);

        if (bmwResult.rows.length > 0) {
            console.log(`  BMW: modelsCount = ${bmwResult.rows[0].modelsCount}`);
        } else {
            console.log('  BMW not found!');
        }

        // Get top 10 by modelsCount
        console.log('\n📊 Top 10 manufacturers by modelsCount in DB:');
        const top10 = await client.query(`
            SELECT name, "modelsCount"
            FROM manufacturer
            ORDER BY "modelsCount" DESC, name ASC
            LIMIT 10
        `);

        top10.rows.forEach((row, i) => {
            console.log(`  ${i + 1}. ${row.name}: ${row.modelsCount}`);
        });

        // Check first 10 alphabetically
        console.log('\n📋 First 10 manufacturers alphabetically:');
        const alpha10 = await client.query(`
            SELECT name, "modelsCount"
            FROM manufacturer
            ORDER BY name ASC
            LIMIT 10
        `);

        alpha10.rows.forEach((row, i) => {
            console.log(`  ${i + 1}. ${row.name}: ${row.modelsCount}`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await client.end();
    }
}

checkRealData();
