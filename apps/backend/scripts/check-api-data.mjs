import pkg from 'pg';
const { Client } = pkg;

async function checkAPIData() {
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

        // Check BMW directly
        console.log('🔍 Checking BMW in database...');
        const bmw = await client.query(`
            SELECT id, name, "modelsCount", pg_typeof("modelsCount") as type
            FROM manufacturer 
            WHERE UPPER(name) = 'BMW'
        `);

        if (bmw.rows.length > 0) {
            const row = bmw.rows[0];
            console.log(`  BMW ID: ${row.id}`);
            console.log(`  BMW modelsCount VALUE: ${row.modelsCount}`);
            console.log(`  BMW modelsCount TYPE: ${row.type}`);
            console.log(`  BMW modelsCount RAW: ${JSON.stringify(row.modelsCount)}`);
        }

        // Check what the first 10 results would be with ORDER BY modelsCount DESC
        console.log('\n📊 First 10 results with ORDER BY modelsCount DESC:');
        const ordered = await client.query(`
            SELECT id, name, "modelsCount"
            FROM manufacturer
            ORDER BY "modelsCount" DESC, name ASC
            LIMIT 10
        `);

        ordered.rows.forEach((row, i) => {
            console.log(`  ${i + 1}. ${row.name}: modelsCount = ${row.modelsCount} (type: ${typeof row.modelsCount})`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await client.end();
    }
}

checkAPIData();
