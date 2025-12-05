import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePmvModelDto {
    @ApiProperty({ example: 1, description: 'Model ID' })
  @IsInt()
  id!: number;

    @ApiProperty({ example: 1, description: 'Manufacturer ID' })
  @IsInt()
  manufacturerId!: number;

    @ApiProperty({ example: 2010, description: 'Start year of production' })
  @IsInt()
  @Min(1900)
  @Max(2100)
  startYear!: number;

    @ApiProperty({ example: 2020, description: 'End year of production' })
  @IsInt()
  @Min(1900)
  @Max(2100)
  endYear!: number;

    @ApiProperty({ example: 'C-Class (W204)', description: 'Model name' })
  @IsString()
  name!: string;

    @ApiProperty({ example: 1, description: 'PMV Category ID' })
  @IsInt()
  pmvCategoryId!: number;

    @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  canBeDisplayed?: boolean;

    @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isPassengerCar?: boolean;

    @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isCommercialVehicle?: boolean;
}
