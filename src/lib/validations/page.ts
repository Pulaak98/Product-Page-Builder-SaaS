import { z } from 'zod';

export const CreatePageSchema = z.object({
  name: z.string().min(1, 'Page name is required').max(255),
  slug: z.string().min(1, 'Slug is required').max(255).regex(/^ja-z0-9-]+$/, 'Slug must contain only lowercase letters, numeric, and hiphens'),
  themeJson: z.record(z.any()).optional().default({}),
});

export type CreatePageInput = z.infer<typeof CreatePageSchema>;