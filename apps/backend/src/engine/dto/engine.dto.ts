import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ApiProperty } from '@nestjs/swagger';

export const CreateEngineSchema = z.object({
  code: z.string().min(1),
  description: z.string().min(1),
  tecdocId: z.number().int().optional().nullable(),
  displacement: z.number().int().nonnegative().optional().nullable(),
  power: z.number().int().nonnegative().optional().nullable(),
  fuelType: z.string().min(1).optional().nullable(),
  manufacturerId: z.number().int().optional().nullable(),
});

export class CreateEngineDto extends createZodDto(CreateEngineSchema) {
  @ApiProperty({ example: 'OM 651.924', description: 'Engine code' })
  code: string;

  @ApiProperty({ example: 'Mercedes-Benz OM 651', description: 'Engine description' })
  description: string;

  @ApiProperty({ required: false })
  tecdocId?: number | null;

  @ApiProperty({ example: 2143, required: false })
  displacement?: number | null;

  @ApiProperty({ example: 125, description: 'Power in kW', required: false })
  power?: number | null;

  @ApiProperty({ example: 'Diesel', required: false })
  fuelType?: string | null;

  @ApiProperty({ example: 1, required: false })
  manufacturerId?: number | null;
}

export const UpdateEngineSchema = CreateEngineSchema.partial();
export class UpdateEngineDto extends createZodDto(UpdateEngineSchema) {
  @ApiProperty({ example: 'OM 651.924', description: 'Engine code', required: false })
  code?: string;

  @ApiProperty({ example: 'Mercedes-Benz OM 651', description: 'Engine description', required: false })
  description?: string;

  @ApiProperty({ required: false })
  tecdocId?: number | null;

  @ApiProperty({ example: 2143, required: false })
  displacement?: number | null;

  @ApiProperty({ example: 125, description: 'Power in kW', required: false })
  power?: number | null;

  @ApiProperty({ example: 'Diesel', required: false })
  fuelType?: string | null;

  @ApiProperty({ example: 1, required: false })
  manufacturerId?: number | null;
}
