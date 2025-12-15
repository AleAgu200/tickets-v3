"use server";

import { prisma } from "@/lib/prisma";
import { kbArticleSchema, kbCategorySchema } from "@/lib/validations";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { z } from "zod";
import { revalidatePath } from "next/cache";

// --- Categories ---

export async function createCategory(data: z.infer<typeof kbCategorySchema>) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.role !== "admin") {
    return { success: false, error: "Unauthorized" };
  }

  const slug = data.name.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
  
  const category = await prisma.knowledgeBaseCategory.create({
    data: {
      name: data.name,
      slug, // simple slug generation, might need unique check
      description: data.description,
      parentId: data.parentId,
    },
  });
  
  revalidatePath("/knowledge-base");
  return { success: true, category };
}

export async function getCategories() {
  return await prisma.knowledgeBaseCategory.findMany({
    include: {
      children: true,
      _count: {
        select: { articles: true }
      }
    }
  });
}

// --- Articles ---

export async function createArticle(data: z.infer<typeof kbArticleSchema>) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || (session.user.role !== "admin" && session.user.role !== "tech")) {
    return { success: false, error: "Unauthorized" };
  }

  const slug = data.title.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "") + "-" + Date.now();

  const article = await prisma.knowledgeBaseArticle.create({
    data: {
      title: data.title,
      slug,
      content: data.content,
      categoryId: data.categoryId,
      visibility: data.visibility,
      isPublished: data.isPublished ?? false,
      tags: data.tags || [],
      authorId: session.user.id,
    },
  });

  revalidatePath("/knowledge-base");
  return { success: true, article };
}

export async function updateArticle(id: string, data: Partial<z.infer<typeof kbArticleSchema>>) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || (session.user.role !== "admin" && session.user.role !== "tech")) {
    return { success: false, error: "Unauthorized" };
  }

  const article = await prisma.knowledgeBaseArticle.update({
    where: { id },
    data: {
      title: data.title,
      content: data.content,
      categoryId: data.categoryId,
      visibility: data.visibility,
      isPublished: data.isPublished,
      tags: data.tags,
    }
  });

  revalidatePath(`/knowledge-base/article/${article.slug}`);
  return { success: true, article };
}
