// ETL Final Test - Migration MySQL → PostgreSQL
import mysql from 'mysql2/promise';
import pg from 'pg';

const { Client } = pg;

console.log('🚀 ETL FINAL TEST - Migration MySQL TecDoc → PostgreSQL');
console.log('====================================================');

async function runETLTest() {
  const mysqlConfig = {
    host: '127.0.0.1',
    port: 3306,
    user: 'tecdoc_user',
    password: 'MotDePasseFort!2025',
    database: 'tecdoc',
  };

  const pgConfig = {
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: '',
    database: 'pmv_docs',
  };

  let mysqlConn, pgClient;

  try {
    // Connexions
    console.log('🔌 Connexions...');
    mysqlConn = await mysql.createConnection(mysqlConfig);
    pgClient = new Client(pgConfig);
    await pgClient.connect();
    console.log('✅ Connexions établies');

    // 1. Setup référentiels minimaux
    console.log('\n🏗️  Setup référentiels...');
    
    // Language par défaut
    await pgClient.query(`
      INSERT INTO language (code, name, created_at, updated_at) 
      VALUES ('fr', 'Français', NOW(), NOW()) 
      ON CONFLICT (code) DO NOTHING
    `);
    
    const langResult = await pgClient.query('SELECT id FROM language WHERE code = $1', ['fr']);
    const languageId = langResult.rows[0].id;
    
    // PMV Category par défaut
    await pgClient.query(`
      INSERT INTO pmv_category (value, label, "languageId", created_at, updated_at) 
      VALUES ('automobile', 'Automobile', $1, NOW(), NOW()) 
      ON CONFLICT DO NOTHING
    `, [languageId]);
    
    const catResult = await pgClient.query('SELECT id FROM pmv_category LIMIT 1');
    const pmvCategoryId = catResult.rows[0].id;
    
    // Country par défaut
    await pgClient.query(`
      INSERT INTO country (code, name, created_at, updated_at) 
      VALUES ('FR', 'France', NOW(), NOW()) 
      ON CONFLICT (code) DO NOTHING
    `);
    
    const countryResult = await pgClient.query('SELECT id FROM country WHERE code = $1', ['FR']);
    const originCountryId = countryResult.rows[0].id;
    
    console.log(`✅ Référentiels: language=${languageId}, pmvCategory=${pmvCategoryId}, country=${originCountryId}`);

    // 2. Migration Manufacturers (échantillon)
    console.log('\n🚀 Migration Manufacturers...');
    
    const [manufacturers] = await mysqlConn.execute(`
      SELECT 
        id,
        Matchcode as matchcode,
        Description as description,
        IsPassengerCar as isPassengerCar,
        IsCommercialVehicle as isCommercialVehicle,
        IsEngine as isEngine,
        IsMotorbike as isMotorbike,
        IsAxle as isAxle,
        CanBeDisplayed as canBeDisplayed
      FROM manufacturers 
      WHERE Description IS NOT NULL
      ORDER BY id
      LIMIT 50
    `);

    console.log(`📥 ${manufacturers.length} manufacturers à migrer`);

    let inserted = 0;
    for (const mfg of manufacturers) {
      try {
        const result = await pgClient.query(`
          INSERT INTO manufacturer (
            "manufacturerId", name, description, "websiteURL", "modelsCount",
            matchcode, "isPassengerCar", "isCommercialVehicle", 
            "isMotorbike", "isEngine", "isAxle", "canBeDisplayed",
            "pmvCategoryId", "originCountryId", created_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW()
          ) ON CONFLICT ("manufacturerId") DO NOTHING
          RETURNING id
        `, [
          mfg.id, mfg.description, mfg.description, null, 0,
          mfg.matchcode, !!mfg.isPassengerCar, !!mfg.isCommercialVehicle,
          !!mfg.isMotorbike, !!mfg.isEngine, !!mfg.isAxle, !!mfg.canBeDisplayed,
          pmvCategoryId, originCountryId
        ]);
        
        if (result.rows.length > 0) {
          inserted++;
          if (inserted <= 5) {
            console.log(`  ✅ ${mfg.id}: ${mfg.description}`);
          }
        }
      } catch (error) {
        console.log(`  ❌ ${mfg.id}: ${error.message}`);
      }
    }

    console.log(`🎉 ${inserted}/${manufacturers.length} manufacturers migrés`);

    // 3. Validation
    console.log('\n🔍 Validation...');
    
    const countResult = await pgClient.query('SELECT COUNT(*) as count FROM manufacturer');
    const totalManufacturers = countResult.rows[0].count;
    
    console.log(`📊 Total manufacturers en base: ${totalManufacturers}`);
    
    if (totalManufacturers > 0) {
      const sample = await pgClient.query(`
        SELECT "manufacturerId", name, matchcode, "isPassengerCar", "isCommercialVehicle"
        FROM manufacturer 
        ORDER BY id 
        LIMIT 3
      `);
      
      console.log('📋 Échantillon:');
      sample.rows.forEach((row, i) => {
        console.log(`  ${i+1}. ID:${row.manufacturerId} | ${row.name} | ${row.matchcode} | PC:${row.isPassengerCar} | CV:${row.isCommercialVehicle}`);
      });
    }

    // 4. Statistiques finales
    console.log('\n📈 Statistiques finales:');
    
    const stats = await Promise.all([
      pgClient.query('SELECT COUNT(*) as count FROM manufacturer'),
      pgClient.query('SELECT COUNT(*) as count FROM language'),
      pgClient.query('SELECT COUNT(*) as count FROM country'),
      pgClient.query('SELECT COUNT(*) as count FROM pmv_category'),
    ]);
    
    console.log(`  📊 Manufacturers: ${stats[0].rows[0].count}`);
    console.log(`  📊 Languages: ${stats[1].rows[0].count}`);
    console.log(`  📊 Countries: ${stats[2].rows[0].count}`);
    console.log(`  📊 PMV Categories: ${stats[3].rows[0].count}`);

    console.log('\n🎉 ETL TEST RÉUSSI !');
    console.log('✅ Base PostgreSQL prête pour migration complète');
    
    return {
      success: true,
      manufacturersMigrated: inserted,
      totalInDatabase: totalManufacturers
    };

  } catch (error) {
    console.error('\n❌ ERREUR ETL:', error.message);
    return { success: false, error: error.message };
  } finally {
    if (mysqlConn) await mysqlConn.end();
    if (pgClient) await pgClient.end();
  }
}

// Exécution
runETLTest()
  .then(result => {
    if (result.success) {
      console.log(`\n🚀 PRÊT POUR LA MIGRATION COMPLÈTE !`);
      console.log(`   Manufacturers migrés: ${result.manufacturersMigrated}`);
      console.log(`   Total en base: ${result.totalInDatabase}`);
    } else {
      console.log(`\n❌ Échec: ${result.error}`);
    }
  })
  .catch(console.error);
