import pkg from 'pg';
const { Client } = pkg;

async function checkSuppliers() {
    const client = new Client({
        host: 'localhost',
        port: 5434,
        user: 'pmvapp',
        password: 'P@ssw0rd!2025',
        database: 'pmv_docs',
    });

    try {
        await client.connect();
        console.log('✅ Connected\n');

        // Check supplier 2
        const supplier = await client.query('SELECT * FROM supplier WHERE id = 2');
        console.log('Supplier ID 2:', supplier.rows[0] || 'NOT FOUND');

        // Check all suppliers
        const allSuppliers = await client.query('SELECT id, name FROM supplier LIMIT 10');
        console.log('\n📋 First 10 suppliers:');
        allSuppliers.rows.forEach(s => console.log(`  ${s.id}: ${s.name}`));

        // Check article 1
        const article = await client.query('SELECT id, code, "supplierId" FROM article WHERE id = 1');
        console.log('\n📦 Article 1:', article.rows[0]);

    } catch (error) {
        console.error('❌', error.message);
    } finally {
        await client.end();
    }
}

checkSuppliers();
