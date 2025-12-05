import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ApiProperty } from '@nestjs/swagger';

export const SignInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export class SignInDto extends createZodDto(SignInSchema) {
  @ApiProperty({ example: 'user@example.com', description: 'User email' })
  email: string;

  @ApiProperty({ example: 'P@ssw0rd!', description: 'User password' })
  password: string;
}
