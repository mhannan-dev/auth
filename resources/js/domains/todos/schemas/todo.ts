import { z } from 'zod';

export const todoSchema = z.object({
    name: z.string().trim().min(1, 'Name is required.').max(255),
    slug: z.string().trim().max(255).optional().or(z.literal('')),
    date: z.string().datetime({ offset: true }).optional().or(z.literal('')),
});
