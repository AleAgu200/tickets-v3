"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { BUCKET_NAME } from "@/lib/minio";

interface SaveFileMetadataParams {
  key: string;
  name: string;
  size: number;
  mimeType: string;
  context: "TICKET" | "COMMENT" | "KB" | "AVATAR";
  contextId: string | number;
}

export async function saveFileMetadata(data: SaveFileMetadataParams) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Basic validation or guest check could happen here too
  // Assuming the upload is already verified via presigned URL generation logic
  // But we double check context connection if possible.

  // contextId needs to be parsed if number
  let ticketId: number | undefined;
  let commentId: string | undefined;
  let kbArticleId: string | undefined;

  if (data.context === "TICKET") {
    ticketId = Number(data.contextId);
  } else if (data.context === "COMMENT") {
    commentId = String(data.contextId);
    // If it's a comment, we might also want to link to ticket?
    // DB schema only links Comment -> Ticket. 
    // File -> Comment is sufficient as we can reach ticket through comment.
  } else if (data.context === "KB") {
    kbArticleId = String(data.contextId);
  }

  const file = await prisma.file.create({
    data: {
      key: data.key,
      bucket: BUCKET_NAME,
      name: data.name,
      mimeType: data.mimeType,
      size: data.size,
      uploadedById: session?.user?.id, // Null if guest
      ticketId,
      commentId,
      kbArticleId,
    },
  });

  return { success: true, file };
}
