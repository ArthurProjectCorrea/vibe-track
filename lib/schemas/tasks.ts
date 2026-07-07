import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(1, "O título é obrigatório").max(255),
  content: z.string().optional().default(""),
  status_id: z.string().uuid("Status inválido"),
  order: z.number().int().default(0),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1, "O título é obrigatório").max(255).optional(),
  content: z.string().optional(),
  status_id: z.string().uuid("Status inválido").optional(),
  order: z.number().int().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export interface TaskStatus {
  id: string;
  name: string;
  order: number;
}

export interface Task {
  id: string;
  title: string;
  content: string;
  status_id: string;
  created_by: string;
  order: number;
  created_at: string;
}
