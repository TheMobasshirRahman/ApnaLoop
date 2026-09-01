'use client';

import { createClient } from '@/lib/supabase/client';

const MAX_IMAGES = 5;
const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.82;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const SIGNED_URL_EXPIRY_SECONDS = 60 * 60 * 24 * 7; // 7 days
const BUCKET = 'listing-images';

export interface UploadedListingImage {
  path: string;
  signedUrl: string;
}

function validateFile(file: File): string | null {
  if (!ALLOWED_MIME.includes(file.type)) {
    return `${file.name}: unsupported file type (use JPEG, PNG, or WebP)`;
  }
  if (file.size > MAX_SIZE_BYTES) {
    return `${file.name}: file too large (max 5MB)`;
  }
  return null;
}

/**
 * Downscales + re-encodes an image client-side via the browser's Canvas API
 * before upload. This avoids adding an image-processing dependency (e.g.
 * browser-image-compression) solely to resize a photo on a metered mobile
 * connection — createImageBitmap + canvas.toBlob already do exactly that,
 * built into every browser this app targets.
 */
async function resizeImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported on this device');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to encode image'))),
      'image/jpeg',
      JPEG_QUALITY
    );
  });
}

/**
 * Uploads up to MAX_IMAGES files to the private `listing-images` Storage
 * bucket under `${ownerId}/...` (matches the RLS path-ownership check in
 * migration 007), and returns a signed, expiring URL for each — the bucket
 * itself is never made public.
 */
export async function uploadListingImages(
  files: File[],
  ownerId: string
): Promise<{ images: UploadedListingImage[]; errors: string[] }> {
  const errors: string[] = [];
  const accepted = files.slice(0, MAX_IMAGES);
  if (files.length > MAX_IMAGES) {
    errors.push(`Only the first ${MAX_IMAGES} images were used (max ${MAX_IMAGES}).`);
  }

  const supabase = createClient();
  const images: UploadedListingImage[] = [];

  for (const file of accepted) {
    const validationError = validateFile(file);
    if (validationError) {
      errors.push(validationError);
      continue;
    }

    try {
      const resizedBlob = await resizeImage(file);
      const path = `${ownerId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, resizedBlob, { contentType: 'image/jpeg', upsert: false });

      if (uploadError) {
        errors.push(`${file.name}: ${uploadError.message}`);
        continue;
      }

      const { data: signedData, error: signError } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(path, SIGNED_URL_EXPIRY_SECONDS);

      if (signError || !signedData) {
        errors.push(`${file.name}: uploaded but failed to generate a viewable link`);
        continue;
      }

      images.push({ path, signedUrl: signedData.signedUrl });
    } catch (err) {
      errors.push(`${file.name}: ${err instanceof Error ? err.message : 'upload failed'}`);
    }
  }

  return { images, errors };
}

/**
 * Batch-refreshes signed URLs for already-stored listing image paths (a
 * single storage.objects RLS check covers the whole batch via
 * createSignedUrls, rather than one round-trip per image).
 */
export async function refreshSignedUrls(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(paths, SIGNED_URL_EXPIRY_SECONDS);

  if (error || !data) return {};

  const map: Record<string, string> = {};
  for (const item of data) {
    if (item.path && item.signedUrl) map[item.path] = item.signedUrl;
  }
  return map;
}
