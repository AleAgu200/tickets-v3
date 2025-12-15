"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const updateUserSchema = z.object({
  userId: z.string(),
  role: z.enum(["admin", "tech", "user"]),
  banned: z.boolean().optional(),
});

export async function updateUserRole(data: z.infer<typeof updateUserSchema>) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    return { success: false, error: "No autorizado" };
  }

  const { userId, role, banned } = data;

  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        role,
        banned,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: "UPDATE_USER",
        details: `Usuario ${user.email} actualizado: rol a ${role}, baneado: ${banned}`,
      },
    });

    revalidatePath("/admin/users");
    return { success: true, user };
  } catch (error) {
    console.error("Error updating user:", error);
    return { success: false, error: "Error al actualizar usuario" };
  }
}

export async function getUsers() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
        return { success: false, error: "No autorizado" };
    }
    
    const users = await prisma.user.findMany({
        orderBy: { createdAt: 'desc' }
    });
    
    return { success: true, users };
}

