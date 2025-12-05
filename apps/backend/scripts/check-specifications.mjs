import pkg from 'pg';
const { Client } = pkg;

async function checkSpecifications() {
    const client = new Client({
        host: 'localhost',
        port: 5434,
        user: 'pmvapp',
        password: 'P@ssw0rd!2025',
        database: 'pmv_docs',
    });

    try {
        await client.connect();
        console.log('✅ Connected to PostgreSQL\n');

        // Check specifications structure
        const result = await client.query(`
            SELECT 
                id,
                code,
                name,
                specifications,
                pg_typeof(specifications) as spec_type
            FROM article 
            WHERE specifications IS NOT NULL 
            LIMIT 5
        `);

        console.log(`📊 Found ${result.rows.length} articles with specifications\n`);

        result.rows.forEach((row, idx) => {
            console.log(`\n--- Article ${idx + 1} ---`);
            console.log(`ID: ${row.id}`);
            console.log(`Code: ${row.code}`);
            console.log(`Name: ${row.name}`);
            console.log(`Type: ${row.spec_type}`);
            console.log(`Specifications:`);
            console.log(JSON.stringify(row.specifications, null, 2));
        });

        // Check if specifications have tecdoc data
        const tecdocCheck = await client.query(`
            SELECT 
                COUNT(*) as total,
                COUNT(CASE WHEN specifications->'tecdoc' IS NOT NULL THEN 1 END) as with_tecdoc,
                COUNT(CASE WHEN specifications->'tecdoc'->>'articleNumber' IS NOT NULL THEN 1 END) as with_article_number
            FROM article 
            WHERE specifications IS NOT NULL
        `);

        console.log('\n\n📈 Statistics:');
        console.log(`Total articles with specs: ${tecdocCheck.rows[0].total}`);
        console.log(`With tecdoc data: ${tecdocCheck.rows[0].with_tecdoc}`);
        console.log(`With article number: ${tecdocCheck.rows[0].with_article_number}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await client.end();
    }
}

checkSpecifications();
