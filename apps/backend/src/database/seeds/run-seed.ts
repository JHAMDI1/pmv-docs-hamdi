import { NestFactory } from '@nestjs/core';
import { SeedModule } from './seed.module.js';
import { LanguageSeedService } from './language/language-seed.service.js';
import { CountrySeedService } from './country/country-seed.service.js';
import { RoleSeedService } from './role/role-seed.service.js';
import { StatusSeedService } from './status/status-seed.service.js';
import { AdminUserSeedService } from './admin-user/admin-user-seed.service.js';

const seeders = {
  language: LanguageSeedService,
  country: CountrySeedService,
  role: RoleSeedService,
  status: StatusSeedService,
  adminUser: AdminUserSeedService,
};

const runSeed = async () => {
  const app = await NestFactory.create(SeedModule);

  // Get the command-line argument (e.g., "language", "country", etc.)
  const args = process.argv.slice(2);
  const seedName = args[0]; // First argument after `npm run seed:run`

  if (seedName) {
    // Run only the specified seed
    const SeedService = seeders[seedName];
    if (!SeedService) {
      console.error(`❌ Seed "${seedName}" not found!`);
      await app.close();
      process.exit(1);
    }

    console.log(`🔹 Running seed: ${seedName}`);
    await app.get(SeedService).run();
  } else {
    // Run all seeders in order
    console.log(`🔹 Running all seeds...`);
    for (const key of Object.keys(seeders)) {
      console.log(`🔸 Running ${key} seed...`);
      await app.get(seeders[key]).run();
    }
  }

  await app.close();
  console.log('✅ Seeding complete.');
};

void runSeed();
