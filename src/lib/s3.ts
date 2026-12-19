import { PutObjectCommand, S3Client, type S3ClientConfig } from "@aws-sdk/client-s3";

const REGION = process.env.S3_REGION || process.env.AWS_REGION;
const BUCKET = process.env.S3_BUCKET;

const config: S3ClientConfig = { region: REGION };
if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  config.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  };
}
const s3Client = new S3Client(config);

export async function uploadBuffer(
  key: string,
  buffer: ArrayBuffer | Uint8Array,
  contentType = "application/octet-stream",
) {
  if (!BUCKET) {
    throw new Error("S3_BUCKET is not configured");
  }

  const body = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: body,
    ContentType: contentType,
  });
  await s3Client.send(command);
  return `s3://${BUCKET}/${key}`;
}
