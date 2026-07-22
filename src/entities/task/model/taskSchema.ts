import { z } from 'zod'

export const taskSchema = z.object({
  title: z.string().min(3, 'минимум 3 символа'),
  status: z.enum(['todo', 'in_progress', 'done']),
  dueDate: z.string().optional().nullable(),
})