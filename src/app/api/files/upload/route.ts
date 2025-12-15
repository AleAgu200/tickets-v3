import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client, BUCKET_NAME } from "@/lib/minio";
import { auth } from "@/lib/auth";
import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from "@/lib/file-utils";
import { headers } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    // TODO: Handle guest uploads (authenticated by ticket token or edit code)
    // For now, we allow authenticated users or basic checks.
    // Ideally, we should pass a context (e.g. ticketId) and verify permissions here.
    
    const body = await req.json();
    const { filename, contentType, size, context, contextId } = body;

    if (!filename || !contentType || !size) {
      return NextResponse.json({ error: "Missing file metadata" }, { status: 400 });
    }

    if (!ALLOWED_FILE_TYPES.includes(contentType)) {
      return NextResponse.json({ error: "File type not supported" }, { status: 400 });
    }

    if (size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File size limit exceeded" }, { status: 400 });
    }

    // Organize keys: {context}/{contextId}/{uuid}-{filename}
    // Context: tickets, kb, avatar
    const prefix = context && contextId ? `${context}/${contextId}/` : "uploads/";
    const uniqueId = crypto.randomUUID();
    const key = `${prefix}${uniqueId}-${filename}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
      ContentLength: size,
      Metadata: {
        originalName: filename,
        uploadedBy: session?.user?.id || "guest",
      }
    });

    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    return NextResponse.json({
      url: presignedUrl,
      key: key,
      bucket: BUCKET_NAME
    });

  } catch (error) {
    console.error("Error generating presigned URL:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
