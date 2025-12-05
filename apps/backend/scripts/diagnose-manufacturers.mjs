import pkg from 'pg';
const { Client } = pkg;

async function diagnoseManufacturers() {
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

        // 1. Find known manufacturers
        console.log('🔍 Looking for known manufacturers...');
        const knownBrands = ['TOYOTA', 'BMW', 'AUDI', 'MERCEDES', 'VOLKSWAGEN', 'FORD', 'PEUGEOT', 'RENAULT', 'CITROEN', 'CHEVROLET'];

        for (const brand of knownBrands) {
            const result = await client.query(`
                SELECT id, name, "modelsCount" 
                FROM manufacturer 
                WHERE UPPER(name) LIKE $1
                LIMIT 1
            `, [`%${brand}%`]);

            if (result.rows.length > 0) {
                const m = result.rows[0];
                console.log(`  ✅ ${m.name} (ID: ${m.id}) - ${m.modelsCount} models`);
            } else {
                console.log(`  ❌ ${brand} NOT FOUND`);
            }
        }

        // 2. Show top manufacturers by modelsCount
        console.log('\n📊 Top 20 manufacturers by modelsCount:');
        const topManu = await client.query(`
            SELECT id, name, "modelsCount" 
            FROM manufacturer 
            WHERE "modelsCount" > 0
            ORDER BY "modelsCount" DESC
            LIMIT 20
        `);

        topManu.rows.forEach((row, i) => {
            console.log(`  ${i + 1}. ${row.name}: ${row.modelscount} models`);
        });

        // 3. Check first 20 manufacturers alphabetically
        console.log('\n📋 First 20 manufacturers alphabetically (current display):');
        const firstAlpha = await client.query(`
            SELECT id, name, "modelsCount" 
            FROM manufacturer 
            ORDER BY name ASC
            LIMIT 20
        `);

        firstAlpha.rows.forEach((row, i) => {
            console.log(`  ${i + 1}. ${row.name}: ${row.modelscount} models`);
        });

        // 4. Check if models exist for a known manufacturer
        console.log('\n🔗 Checking models for TOYOTA...');
        const toyotaId = await client.query(`
            SELECT id FROM manufacturer WHERE UPPER(name) = 'TOYOTA' LIMIT 1
        `);

        if (toyotaId.rows.length > 0) {
            const tid = toyotaId.rows[0].id;
            const toyotaModels = await client.query(`
                SELECT id, name, "startYear", "endYear"
                FROM pmv_model 
                WHERE "manufacturerId" = $1
                ORDER BY name
                LIMIT 10
            `, [tid]);

            console.log(`  Found ${toyotaModels.rowCount} models for Toyota (ID: ${tid}):`);
            toyotaModels.rows.forEach(m => {
                console.log(`    - ${m.name} (${m.startYear}-${m.endYear})`);
            });
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await client.end();
    }
}

diagnoseManufacturers();
