import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LanguageEntity } from '../../../language/entites/language.entity.js';
const LANGUAGES: Array<Pick<LanguageEntity, 'name' | 'isoCode' | 'locale' | 'flagEmoji'>> = [
  { name: 'English', isoCode: 'en', locale: 'en-US', flagEmoji: '🇺🇸' },
  { name: 'French', isoCode: 'fr', locale: 'fr-FR', flagEmoji: '🇫🇷' },
  { name: 'German', isoCode: 'de', locale: 'de-DE', flagEmoji: '🇩🇪' },
  { name: 'Spanish', isoCode: 'es', locale: 'es-ES', flagEmoji: '🇪🇸' },
  { name: 'Italian', isoCode: 'it', locale: 'it-IT', flagEmoji: '🇮🇹' },
];

@Injectable()
export class LanguageSeedService {
  constructor(
    @InjectRepository(LanguageEntity)
    private repository: Repository<LanguageEntity>,
  ) {}

  async run() {
    const count = await this.repository.count();

    if (count === 0) {
      const languages = LANGUAGES;
      await this.repository.save(
        languages.map(lang => this.repository.create(lang)),
      );
      console.log(`✅ Inserted ${languages.length} languages`);
    } else {
      console.log(`⏭️ Languages already exist (${count} records)`);
    }
  }
}
