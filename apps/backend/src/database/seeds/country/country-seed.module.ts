import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CountryEntity } from '../../../country/entites/country.entity.js';
import { LanguageEntity } from '../../../language/entites/language.entity.js';
import { CountrySeedService } from './country-seed.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([CountryEntity, LanguageEntity])],
  providers: [CountrySeedService],
  exports: [CountrySeedService],
})
export class CountrySeedModule {}
