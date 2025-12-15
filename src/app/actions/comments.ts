"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { sendEmail } from "@/lib/email";
import { z } from "zod";

const commentSchema = z.object({
  ticketId: z.number(),
  content: z.string().min(1, "El comentario no puede estar vacío"),
  editCode: z.string().optional(), // For guests
  attachments: z.array(z.string()).optional(),
});

export async function addComment(data: z.infer<typeof commentSchema>) {
  const result = commentSchema.safeParse(data);
  if (!result.success) {
    return { success: false, error: result.error.errors };
  }

  const { ticketId, content, editCode, attachments } = result.data;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: {
        assignedTo: true,
        externalContact: true
    }
  });

    if (!ticket) {
    return { success: false, error: "Ticket no encontrado" };
  }

  // Authorization Check
  let userId = null;
  let isGuest = false;

  if (session) {
    userId = session.user.id;
  } else {
    // Guest must have valid editCode
    if (ticket.editCode !== editCode) {
      return { success: false, error: "No autorizado" };
    }
    isGuest = true;
  }

  // Create Comment
  const comment = await prisma.ticketComment.create({
    data: {
      ticketId,
      content,
      userId,
    },
  });

  // Link Attachments
  if (attachments && attachments.length > 0) {
    await prisma.file.updateMany({
        where: {
            key: { in: attachments },
            commentId: null 
        },
        data: {
            commentId: comment.id,
            // Also link to ticket for easier retrieval
            ticketId: ticket.id
        }
    });
  }

  // Notifications
  // If Commenter is Tech/Admin -> Notify Guest
  // If Commenter is Guest -> Notify Assigned Tech
  
  if (isGuest) {
      if (ticket.assignedTo?.email) {
          await sendEmail(
              ticket.assignedTo.email,
              `Nuevo Comentario en Ticket #${ticket.id}`,
              `Un invitado comentó en el ticket #${ticket.id}:\n\n"${content}"`
          );
      }
  } else {
      // Internal User commented
      if (ticket.externalContact?.email) {
           await sendEmail(
              ticket.externalContact.email,
              `Actualización en Ticket #${ticket.id}`,
              `Nueva respuesta en tu ticket:\n\n"${content}"\n\nVer ticket: ${process.env.BETTER_AUTH_URL}/tickets/edit/${ticket.id}?code=${ticket.editCode}`
          );
      }
  }

  revalidatePath(`/tickets/${ticketId}`);
  revalidatePath(`/tickets/edit/${ticketId}`);
  
  return { success: true, comment };
}
