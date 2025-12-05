import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CountryEntity } from '../../../country/entites/country.entity.js';
import { LanguageEntity } from '../../../language/entites/language.entity.js';
const COUNTRIES: Array<Pick<CountryEntity, 'name' | 'currencyCode' | 'isoCode2' | 'isoCode3'>> = [
  { name: 'Germany', currencyCode: 'EUR', isoCode2: 'DE', isoCode3: 'DEU' },
  { name: 'France', currencyCode: 'EUR', isoCode2: 'FR', isoCode3: 'FRA' },
  { name: 'United States', currencyCode: 'USD', isoCode2: 'US', isoCode3: 'USA' },
  { name: 'United Kingdom', currencyCode: 'GBP', isoCode2: 'GB', isoCode3: 'GBR' },
  { name: 'Italy', currencyCode: 'EUR', isoCode2: 'IT', isoCode3: 'ITA' },
  { name: 'Spain', currencyCode: 'EUR', isoCode2: 'ES', isoCode3: 'ESP' },
  { name: 'Japan', currencyCode: 'JPY', isoCode2: 'JP', isoCode3: 'JPN' },
  { name: 'China', currencyCode: 'CNY', isoCode2: 'CN', isoCode3: 'CHN' },
  { name: 'Canada', currencyCode: 'CAD', isoCode2: 'CA', isoCode3: 'CAN' },
  { name: 'Australia', currencyCode: 'AUD', isoCode2: 'AU', isoCode3: 'AUS' },
];

@Injectable()
export class CountrySeedService {
  constructor(
    @InjectRepository(CountryEntity)
    private countryRepository: Repository<CountryEntity>,
    @InjectRepository(LanguageEntity)
    private languageRepository: Repository<LanguageEntity>,
  ) {}

  async run() {
    const count = await this.countryRepository.count();

    if (count === 0) {
      // Get default language (English)
      const language = await this.languageRepository.findOne({ where: { isoCode: 'en' } });
      if (!language) {
        throw new Error('Language with isoCode "en" not found. Please run language seed first.');
      }
      const countries: Partial<CountryEntity>[] = COUNTRIES.map(c => ({
        name: c.name,
        currencyCode: c.currencyCode,
        isoCode2: c.isoCode2,
        isoCode3: c.isoCode3,
        language: language,
      }));

      await this.countryRepository.save(
        countries.map(country => this.countryRepository.create(country)),
      );
      console.log(`✅ Inserted ${countries.length} countries`);
    } else {
      console.log(`⏭️ Countries already exist (${count} records)`);
    }
  }
}
