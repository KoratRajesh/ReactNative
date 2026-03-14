import * as FileSystem from 'expo-file-system';
import {
  read as exifyRead,
  write as exifyWrite,
  ExifTags,
} from '@lodev09/react-native-exify';

/**
 * Resolves any URI (ph://, assets-library://, content://, file://, bare path)
 * to a file-system path WITH A SCHEME that exify can process natively.
 * Exify strictly requires a scheme and will fail on bare paths.
 */
const toFileUri = (uri: string): string => {
  if (
    uri.startsWith('file://') ||
    uri.startsWith('ph://') ||
    uri.startsWith('content://') ||
    uri.startsWith('assets-library://')
  ) {
    return uri;
  }
  // If it's a bare path (absolute or relative), prepend file://
  return `file://${uri.replace(/^\/+/, '/')}`; // Ensures a single leading slash
};

const toReadablePath = async (uri: string): Promise<string> => {
  // file:// and bare paths — pass through directly
  if (uri.startsWith('file://') || uri.startsWith('/')) {
    return toFileUri(uri);
  }
  // ph:// and assets-library:// — exify reads these natively via iOS Photos
  // framework, so pass them directly without copying (copyAsync fails on these)
  if (uri.startsWith('ph://') || uri.startsWith('assets-library://')) {
    return uri;
  }
  // content:// (Android) — must be copied to cache first
  const tmpPath = `file://${FileSystem.cacheDirectory?.replace(
    'file://',
    ''
  )}exif_read_${Date.now()}.jpg`;
  await FileSystem.copyAsync({ from: uri, to: tmpPath });
  return tmpPath;
};

/**
 * Reads EXIF metadata tags natively from an image URI without full file Base64 decoding.
 * Returns null if the image has no EXIF or reading fails.
 */
export const readExif = async (uri: string): Promise<ExifTags | null> => {
  try {
    const path = await toReadablePath(uri);
    return await exifyRead(path);
  } catch (e: unknown) {
    console.warn('[exif] readExif failed:', (e as Error)?.message || e);
    return null;
  }
};

/**
 * Logs EXIF metadata tags with a descriptive label for debugging.
 */
export const logExif = (label: string, exifTags: ExifTags | null): void => {
  if (exifTags) {
    console.log(`[EXIF] ${label}:`, JSON.stringify(exifTags, null, 2));
  } else {
    console.log(`[EXIF] ${label}: null (no EXIF data found)`);
  }
};

/**
 * Compares two EXIF snapshots and logs which keys were added, removed, or changed.
 */
export const diffExif = (
  label: string,
  before: ExifTags | null,
  after: ExifTags | null
): void => {
  const beforeKeys = Object.keys(before ?? {});
  const afterKeys = Object.keys(after ?? {});

  const lost = beforeKeys.filter((k) => !(k in (after ?? {})));
  const gained = afterKeys.filter((k) => !(k in (before ?? {})));
  const changed = beforeKeys.filter(
    (k) =>
      k in (after ?? {}) &&
      JSON.stringify((before as Record<string, unknown>)[k]) !==
        JSON.stringify((after as Record<string, unknown>)[k])
  );

  if (lost.length === 0 && gained.length === 0 && changed.length === 0) {
    console.log(`[EXIF] ${label}: no changes — all tags preserved ✓`);
    return;
  }
  if (lost.length > 0) {
    console.warn(`[EXIF] ${label}: LOST tags (${lost.length}):`, lost);
  }
  if (changed.length > 0) {
    console.warn(`[EXIF] ${label}: CHANGED tags (${changed.length}):`, changed);
  }
  if (gained.length > 0) {
    console.log(`[EXIF] ${label}: gained tags (${gained.length}):`, gained);
  }
};

/**
 * Re-embeds EXIF metadata natively into an image file (must be a file:// or bare path).
 * No-ops silently if embedding fails so it never breaks the upload flow.
 */
export const embedExif = async (
  uri: string,
  exifTags: ExifTags
): Promise<void> => {
  try {
    const path = toFileUri(uri);
    await exifyWrite(path, exifTags);
  } catch (e: unknown) {
    console.warn(
      'embedExif: could not embed EXIF data:',
      (e as Error)?.message || e
    );
  }
};
