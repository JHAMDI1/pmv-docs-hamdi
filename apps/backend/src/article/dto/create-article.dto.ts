import { ApiProperty } from '@nestjs/swagger';

export class CreateArticleDto {
  @ApiProperty({ example: 'Brake Pad Set', description: 'Name of the article' })
  name: string;

  @ApiProperty({ example: 'BP-12345', description: 'Unique code for the article' })
  code: string;

  @ApiProperty({ example: { weight: '2kg', material: 'Ceramic' }, description: 'Technical specifications of the article', required: false })
  specifications?: any;
}
