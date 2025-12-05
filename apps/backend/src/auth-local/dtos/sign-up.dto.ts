import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ApiProperty } from '@nestjs/swagger';

export const SignUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).optional().nullable(),
});

export class SignUpDto extends createZodDto(SignUpSchema) {
  @ApiProperty({ example: 'newuser@example.com', description: 'User email' })
  email: string;

  @ApiProperty({ example: 'P@ssw0rd!', description: 'User password (min 6 characters)' })
  password: string;

  @ApiProperty({ example: 'John Doe', description: 'User full name', required: false })
  name?: string | null;
}
