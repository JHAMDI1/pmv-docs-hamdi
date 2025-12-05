import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateArticleMediaSchema = z.object({
  articleId: z.number().int().positive(),
  fileId: z.string().uuid(),
  docType: z.string().min(1).optional().nullable(),
  description: z.string().optional().nullable(),
  showImmediately: z.boolean().optional().default(false),
});

export class CreateArticleMediaDto extends createZodDto(CreateArticleMediaSchema) {}
