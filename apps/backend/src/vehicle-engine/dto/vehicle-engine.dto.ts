import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ApiProperty } from '@nestjs/swagger';

export const CreateVehicleEngineSchema = z.object({
  pmvModelId: z.number().int().positive(),
  engineId: z.number().int().positive(),
});

export class CreateVehicleEngineDto extends createZodDto(CreateVehicleEngineSchema) {
  @ApiProperty({ example: 1, description: 'Vehicle Model ID' })
  pmvModelId: number;

  @ApiProperty({ example: 1, description: 'Engine ID' })
  engineId: number;
}
