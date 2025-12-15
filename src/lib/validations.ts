import { z } from "zod";

export const ticketSchema = z.object({
  subject: z.string().min(5, "El asunto debe tener al menos 5 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  email: z.string().email("Dirección de correo inválida").optional(),
  phone: z.string().optional(),
  name: z.string().optional(),
  attachments: z.array(z.string()).optional(), // Array of file keys
});

export const assignTicketSchema = z.object({
  ticketId: z.number(),
  assigneeId: z.string(),
});

export const updateTicketStatusSchema = z.object({
  ticketId: z.number(),
  status: z.enum(["NEW", "ASSIGNED", "IN_PROCESS", "RESOLVED", "CLOSED"]),
});

export const kbArticleSchema = z.object({
  title: z.string().min(5),
  content: z.string().min(20),
  categoryId: z.string(),
  visibility: z.enum(["PUBLIC", "AUTHENTICATED", "INTERNAL"]),
  isPublished: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
});

export const kbCategorySchema = z.object({
  name: z.string().min(3),
  description: z.string().optional(),
  parentId: z.string().optional(),
});
