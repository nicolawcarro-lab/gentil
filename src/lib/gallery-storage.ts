import { z } from 'zod';

const galleryStoragePathSchema = z
  .string()
  .max(41)
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpe?g|png|webp)$/i);

export function parseGalleryStoragePath(value: unknown): string | null {
  const parsed = galleryStoragePathSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
