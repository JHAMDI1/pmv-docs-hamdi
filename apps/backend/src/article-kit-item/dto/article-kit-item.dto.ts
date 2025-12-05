import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateArticleKitItemSchema = z.object({
  parentArticleId: z.number().int().positive(),
  childArticleId: z.number().int().positive(),
  quantity: z.number().nonnegative().optional().nullable(),
  sequence: z.number().int().nonnegative().optional().nullable(),
});

export class CreateArticleKitItemDto extends createZodDto(CreateArticleKitItemSchema) {}
