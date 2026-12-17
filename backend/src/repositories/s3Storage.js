import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { env } from '../config/env.js';
import { validateBase64Image } from '../utils/validators.js';
import { generateId } from '../utils/crypto.js';

let s3Client = null;
function getS3Client() {
  if (!s3Client) {
    s3Client = new S3Client({ region: env.awsRegion });
  }
  return s3Client;
}

/**
 * Validates and persists a donation image to Amazon S3 when `S3_BUCKET` is configured,
 * otherwise preserves the validated data URI for local development mode.
 */
export async function saveDonationImage(imageData) {
  if (!imageData) return null;
  const parsed = validateBase64Image(imageData);

  if (env.s3Bucket) {
    const ext = parsed.mimeType.split('/')[1] || 'jpg';
    const key = `donations/${generateId('img')}.${ext}`;
    await getS3Client().send(
      new PutObjectCommand({
        Bucket: env.s3Bucket,
        Key: key,
        Body: parsed.buffer,
        ContentType: parsed.mimeType,
      })
    );
    return `https://${env.s3Bucket}.s3.${env.awsRegion}.amazonaws.com/${key}`;
  }

  // Local fallback: store validated data URL without calling AWS S3
  return imageData;
}
