import { describe, expect, it } from 'vitest';
import { parseGalleryStoragePath } from '@/lib/gallery-storage';

describe('gallery storage access', () => {
  it('accepts the generated JPEG, PNG and WebP file names', () => {
    const id = '123e4567-e89b-42d3-a456-426614174000';
    expect(parseGalleryStoragePath(`${id}.jpeg`)).toBe(`${id}.jpeg`);
    expect(parseGalleryStoragePath(`${id}.png`)).toBe(`${id}.png`);
    expect(parseGalleryStoragePath(`${id}.webp`)).toBe(`${id}.webp`);
  });

  it('rejects paths outside the gallery upload format', () => {
    expect(parseGalleryStoragePath('../../private.jpeg')).toBeNull();
    expect(parseGalleryStoragePath('other/123e4567-e89b-42d3-a456-426614174000.jpeg')).toBeNull();
    expect(parseGalleryStoragePath('arquivo.jpeg')).toBeNull();
  });

  it('rejects executable and missing file types', () => {
    expect(parseGalleryStoragePath('123e4567-e89b-42d3-a456-426614174000.svg')).toBeNull();
    expect(parseGalleryStoragePath('')).toBeNull();
    expect(parseGalleryStoragePath(undefined)).toBeNull();
  });
});
