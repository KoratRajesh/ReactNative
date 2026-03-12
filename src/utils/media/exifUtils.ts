import * as FileSystem from 'expo-file-system';
import piexif from 'piexifjs';

/**
 * Resolves any URI (ph://, assets-library://, content://, file://, bare path)
 * to a bare file-system path that FileSystem.readAsStringAsync can read.
 */
const toFileUri = (uri: string): string => {
  if (uri.startsWith('file://')) return uri;
  if (uri.startsWith('/')) return `file://${uri}`;
  return uri;
};

const toReadablePath = async (uri: string): Promise<string> => {
  if (uri.startsWith('/') || uri.startsWith('file://')) {
    return toFileUri(uri);
  }
  // ph://, assets-library://, content:// — copy original bytes to cache first
  // FileSystem.cacheDirectory already has file:// prefix on both platforms
  const tmpPath = `${FileSystem.cacheDirectory}exif_read_${Date.now()}.jpg`;
  await FileSystem.copyAsync({ from: uri, to: tmpPath });
  return tmpPath;
};

// Maps piexifjs IFD section names to their TAGS lookup key
const IFD_TO_TAG_SECTION: Record<string, string> = {
  '0th': 'Image',
  Exif: 'Photo',
  GPS: 'GPSInfo',
  '1st': 'Image',
};

/**
 * Reads and dumps EXIF bytes from an image URI.
 * Returns null if the image has no EXIF or reading fails.
 */
export const readExif = async (uri: string): Promise<string | null> => {
  try {
    const path = await toReadablePath(uri);
    console.log('[exif] reading path:', path);
    const base64 = await FileSystem.readAsStringAsync(path, {
      encoding: FileSystem.EncodingType.Base64,
    });
    console.log(
      '[exif] base64 length:',
      base64.length,
      'prefix:',
      base64.slice(0, 20)
    );
    const exifObj = piexif.load(`data:image/jpeg;base64,${base64}`);
    console.log('[exif] loaded exifObj keys:', Object.keys(exifObj));
    return piexif.dump(exifObj);
  } catch (e) {
    console.warn('[exif] readExif failed:', e);
    return null;
  }
};

/**
 * Reads EXIF from an image URI and returns it as a human-readable object
 * with tag names as keys instead of numeric IDs. Useful for logging.
 */
export const readExifData = async (
  uri: string
): Promise<Record<string, Record<string, unknown>> | null> => {
  try {
    const path = await toReadablePath(uri);
    const base64 = await FileSystem.readAsStringAsync(path, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const exifObj = piexif.load(`data:image/jpeg;base64,${base64}`);
    const result: Record<string, Record<string, unknown>> = {};

    for (const [ifd, tags] of Object.entries(exifObj)) {
      if (ifd === 'thumbnail' || !tags || typeof tags !== 'object') continue;
      const tagDefs = piexif.TAGS[IFD_TO_TAG_SECTION[ifd]] ?? {};
      const section: Record<string, unknown> = {};
      for (const [tagId, value] of Object.entries(tags as object)) {
        const name = tagDefs[Number(tagId)]?.name ?? `tag_${tagId}`;
        section[name] = value;
      }
      if (Object.keys(section).length > 0) {
        result[ifd] = section;
      }
    }

    return Object.keys(result).length > 0 ? result : null;
  } catch {
    return null;
  }
};

/**
 * Re-embeds previously read EXIF bytes into an image file (must be a file:// or bare path).
 * No-ops silently if embedding fails so it never breaks the upload flow.
 */
export const embedExif = async (
  uri: string,
  exifBytes: string
): Promise<void> => {
  try {
    const path = toFileUri(uri);
    const base64 = await FileSystem.readAsStringAsync(path, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const patched = piexif.insert(
      exifBytes,
      `data:image/jpeg;base64,${base64}`
    );
    await FileSystem.writeAsStringAsync(
      path,
      patched.replace(/^data:image\/\w+;base64,/, ''),
      { encoding: FileSystem.EncodingType.Base64 }
    );
  } catch (e) {
    console.warn('embedExif: could not embed EXIF data', e);
  }
};
