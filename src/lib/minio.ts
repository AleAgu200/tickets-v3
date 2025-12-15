import { S3Client } from "@aws-sdk/client-s3";

const MINIO_ENDPOINT = process.env.MINIO_ENDPOINT || "localhost";
const MINIO_PORT = process.env.MINIO_PORT ? parseInt(process.env.MINIO_PORT) : 9000;
const MINIO_USE_SSL = process.env.MINIO_USE_SSL === "true";
const MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY!;
const MINIO_SECRET_KEY = process.env.MINIO_SECRET_KEY!;

export const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || "tickets";

export const s3Client = new S3Client({
  region: "us-east-1", // Minio defaults to this often, or it can be anything
  endpoint: `http${MINIO_USE_SSL ? "s" : ""}://${MINIO_ENDPOINT}:${MINIO_PORT}`,
  forcePathStyle: true, // Required for Minio
  credentials: {
    accessKeyId: MINIO_ACCESS_KEY,
    secretAccessKey: MINIO_SECRET_KEY,
  },
});
