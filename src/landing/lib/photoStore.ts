import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";

/*
 * Owner house photos (server only): the browser uploads straight to the media bucket with a short-
 * lived presigned PUT, under landing-leads/<leadId>/. The bucket is public-read, so the stored URL
 * is the plain object URL.
 *
 * Env (Amplify): LANDING_S3_ACCESS_KEY_ID + LANDING_S3_SECRET_ACCESS_KEY (an IAM user allowed only
 * s3:PutObject on landing-leads/*), LANDING_S3_BUCKET, LANDING_S3_REGION. Without a bucket,
 * uploads are off and the form still saves the sign-up (photo count only).
 */
const BUCKET = process.env.LANDING_S3_BUCKET ?? "";
const REGION = process.env.LANDING_S3_REGION ?? "ap-south-1";
const PREFIX = "landing-leads";
const TYPES = { "image/webp": "webp", "image/jpeg": "jpg" } as const;
export type PhotoType = keyof typeof TYPES;
export const MAX_PHOTOS = 10;
const MAX_BYTES = 2_000_000; // compressed client-side to ~300KB; generous ceiling

let client: S3Client | null = null;
function s3() {
  if (client) return client;
  const id = process.env.LANDING_S3_ACCESS_KEY_ID;
  const secret = process.env.LANDING_S3_SECRET_ACCESS_KEY;
  client = new S3Client({
    region: REGION,
    // Explicit keys in production; locally the SDK's default chain (e.g. AWS_PROFILE) is used.
    ...(id && secret ? { credentials: { accessKeyId: id, secretAccessKey: secret } } : {}),
    requestChecksumCalculation: "WHEN_REQUIRED", // keep presigned PUT URLs browser-friendly
  });
  return client;
}

export const uploadsEnabled = () => BUCKET !== "";
const publicBase = () => `https://${BUCKET}.s3.${REGION}.amazonaws.com`;
export const isPhotoType = (t: unknown): t is PhotoType => typeof t === "string" && t in TYPES;

/** Presigned PUT URLs for one lead's photos. */
export async function presignPhotos(leadId: string, types: PhotoType[]) {
  return Promise.all(
    types.slice(0, MAX_PHOTOS).map(async (type) => {
      const key = `${PREFIX}/${leadId}/${randomUUID()}.${TYPES[type]}`;
      const uploadUrl = await getSignedUrl(
        s3(),
        new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: type, CacheControl: "public, max-age=31536000, immutable" }),
        { expiresIn: 600 },
      );
      return { uploadUrl, url: `${publicBase()}/${key}`, maxBytes: MAX_BYTES };
    }),
  );
}

/** Keep only URLs that point into this lead's own folder (never trust client URLs blindly). */
export function ownPhotoUrls(leadId: string, urls: unknown): string[] {
  if (!uploadsEnabled() || !Array.isArray(urls)) return [];
  const base = `${publicBase()}/${PREFIX}/${leadId}/`;
  const ok = /^[0-9a-f-]{36}\.(webp|jpg)$/i;
  return urls
    .filter((u): u is string => typeof u === "string" && u.startsWith(base) && ok.test(u.slice(base.length)))
    .slice(0, MAX_PHOTOS);
}
