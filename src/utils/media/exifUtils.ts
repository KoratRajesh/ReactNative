import * as MediaLibrary from 'expo-media-library';
import RNFetchBlob from 'rn-fetch-blob';

export type ExifData = {
  /** Raw platform EXIF dict, available for ph:// and assets-library:// URIs */
  raw?: object;
  /** GPS location if embedded in EXIF */
  location?: { latitude: number; longitude: number };
  /** Camera make (e.g. "Apple") */
  make?: string;
  /** Camera model (e.g. "iPhone 15 Pro") */
  model?: string;
  /** Date/time string when the photo was originally taken */
  dateTimeOriginal?: string;
  /** Image orientation (1–8) */
  orientation?: number;
  /** ISO speed rating */
  iso?: number;
  /** Exposure time as a rational string, e.g. "1/120" */
  exposureTime?: string;
  /** F-number */
  fNumber?: number;
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Reads EXIF data from an image file path.
 *
 * Supports:
 *  - `ph://`             (iOS photo library)
 *  - `assets-library://` (legacy iOS photo library)
 *  - `content://`        (Android media URI)
 *  - `file://` / bare path (local file)
 *
 * Never throws – returns `null` if EXIF cannot be read.
 */
export async function readExifFromPath(
  filePath: string
): Promise<ExifData | null> {
  try {
    if (
      filePath.startsWith('ph://') ||
      filePath.startsWith('assets-library://')
    ) {
      return await readExifFromMediaLibraryUri(filePath);
    }

    return await readExifFromFileBytes(filePath);
  } catch (err) {
    console.warn('[exifUtils] Failed to read EXIF:', err);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Strategy 1: expo-media-library  (ph:// and assets-library://)
// ---------------------------------------------------------------------------

async function readExifFromMediaLibraryUri(
  uri: string
): Promise<ExifData | null> {
  // Extract the asset ID from ph://<id>/... or assets-library://...
  let assetId: string;

  if (uri.startsWith('ph://')) {
    // Format: ph://<UUID>/...
    assetId = uri.replace('ph://', '').split('/')[0];
  } else {
    // assets-library://asset/asset.HEIC?id=<UUID>&ext=HEIC
    const match = uri.match(/[?&]id=([^&]+)/);
    if (!match) {
      console.warn(
        '[exifUtils] Could not extract asset ID from assets-library URI:',
        uri
      );
      return null;
    }
    assetId = match[1];
  }

  const assetInfo = await MediaLibrary.getAssetInfoAsync(assetId);
  if (!assetInfo) return null;

  const exif = assetInfo.exif as
    | Record<string, Record<string, unknown>>
    | undefined;
  const location = assetInfo.location;

  // Safe helper: reads a value from a nested EXIF sub-dict or falls back to the top-level key
  const getProp = <T>(subKey: string, propKey: string): T | undefined => {
    const fromSub = exif?.[subKey]?.[propKey];
    if (fromSub !== undefined) return fromSub as T;
    return exif?.[propKey] as T | undefined;
  };

  const result: ExifData = {
    raw: exif,
    location: location
      ? { latitude: location.latitude, longitude: location.longitude }
      : undefined,
    orientation: assetInfo.orientation,
  };

  if (exif) {
    result.make = getProp<string>('{TIFF}', 'Make');
    result.model = getProp<string>('{TIFF}', 'Model');
    result.dateTimeOriginal = getProp<string>('{Exif}', 'DateTimeOriginal');
    result.iso = getProp<number>('{Exif}', 'ISOSpeedRatings');
    result.fNumber = getProp<number>('{Exif}', 'FNumber');
    const et = getProp<number[]>('{Exif}', 'ExposureTime');
    if (et != null) {
      result.exposureTime = formatRational(et);
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// Strategy 2: Binary EXIF header parse via RNFetchBlob  (file:// / content://)
// ---------------------------------------------------------------------------

/**
 * Reads the first 64 KB of the file as base64 and manually parses the EXIF
 * APP1 marker to extract common tags.  This avoids any JS-side EXIF library.
 */
async function readExifFromFileBytes(
  filePath: string
): Promise<ExifData | null> {
  const cleanPath = filePath.replace('file://', '');

  // Read only the first 64 KB – enough for the APP1 / EXIF segment
  const CHUNK = 65536;
  let base64: string;
  try {
    const stream = await RNFetchBlob.fs.readStream(cleanPath, 'base64', CHUNK);
    base64 = await new Promise<string>((resolve, reject) => {
      let data = '';
      stream.open();
      stream.onData((chunk: string) => {
        data += chunk;
        // Only need the first chunk
        stream.onData(() => {}); // stop accumulating
      });
      stream.onEnd(() => resolve(data));
      stream.onError(reject);
    });
  } catch (err) {
    console.warn('[exifUtils] Could not read file for EXIF parse:', err);
    return null;
  }

  const bytes = base64ToUint8Array(base64);
  return parseJpegExif(bytes);
}

// ---------------------------------------------------------------------------
// Minimal JPEG / EXIF / TIFF parser
// ---------------------------------------------------------------------------

function parseJpegExif(data: Uint8Array): ExifData | null {
  // JPEG must start with FF D8
  if (data[0] !== 0xff || data[1] !== 0xd8) return null;

  let offset = 2;

  while (offset + 4 < data.length) {
    if (data[offset] !== 0xff) break;

    const marker = data[offset + 1];
    const segLen = readUint16BE(data, offset + 2); // includes the 2-byte length field

    // APP1 marker = 0xE1
    if (marker === 0xe1) {
      // Check for "Exif\0\0" magic
      if (
        data[offset + 4] === 0x45 && // E
        data[offset + 5] === 0x78 && // x
        data[offset + 6] === 0x69 && // i
        data[offset + 7] === 0x66 && // f
        data[offset + 8] === 0x00 &&
        data[offset + 9] === 0x00
      ) {
        const tiffStart = offset + 10;
        return parseTiff(data, tiffStart);
      }
    }

    // Skip to the next segment
    offset += 2 + segLen;
  }

  return null;
}

function parseTiff(data: Uint8Array, tiffStart: number): ExifData | null {
  // Byte order: "II" = little-endian, "MM" = big-endian
  const byteOrder = String.fromCharCode(data[tiffStart], data[tiffStart + 1]);
  const le = byteOrder === 'II';

  const readU16 = (off: number) =>
    le ? readUint16LE(data, off) : readUint16BE(data, off);
  const readU32 = (off: number) =>
    le ? readUint32LE(data, off) : readUint32BE(data, off);

  // IFD0 offset
  const ifd0Offset = tiffStart + readU32(tiffStart + 4);

  const result: ExifData = {};
  let exifIfdOffset: number | undefined;
  let gpsIfdOffset: number | undefined;

  parseIFD(data, ifd0Offset, tiffStart, le, readU16, readU32, (tag, value) => {
    // IFD0 / TIFF tags
    if (tag === 0x010f) result.make = value as string; // Make
    if (tag === 0x0110) result.model = value as string; // Model
    if (tag === 0x0112) result.orientation = value as number; // Orientation
    if (tag === 0x8769) exifIfdOffset = value as number; // ExifIFD pointer
    if (tag === 0x8825) gpsIfdOffset = value as number; // GPSIFD pointer
  });

  if (exifIfdOffset != null) {
    parseIFD(
      data,
      tiffStart + exifIfdOffset,
      tiffStart,
      le,
      readU16,
      readU32,
      (tag, value) => {
        if (tag === 0x9003) result.dateTimeOriginal = value as string; // DateTimeOriginal
        if (tag === 0x8827) result.iso = value as number; // ISOSpeedRatings
        if (tag === 0x829a)
          result.exposureTime = formatRational(value as number[]); // ExposureTime
        if (tag === 0x829d) result.fNumber = rationalToFloat(value as number[]); // FNumber
      }
    );
  }

  if (gpsIfdOffset != null) {
    let latRef = 'N';
    let lonRef = 'E';
    let latRational: number[][] | null = null;
    let lonRational: number[][] | null = null;

    parseIFD(
      data,
      tiffStart + gpsIfdOffset,
      tiffStart,
      le,
      readU16,
      readU32,
      (tag, value) => {
        if (tag === 0x0001) latRef = (value as string)[0] ?? 'N';
        if (tag === 0x0002) latRational = value as number[][];
        if (tag === 0x0003) lonRef = (value as string)[0] ?? 'E';
        if (tag === 0x0004) lonRational = value as number[][];
      }
    );

    if (latRational && lonRational) {
      const lat = dmsToDecimal(latRational as number[][], latRef);
      const lon = dmsToDecimal(lonRational as number[][], lonRef);
      result.location = { latitude: lat, longitude: lon };
    }
  }

  return Object.keys(result).length > 0 ? result : null;
}

type TagCallback = (
  tag: number,
  value: string | number | number[] | number[][]
) => void;

function parseIFD(
  data: Uint8Array,
  ifdOffset: number,
  tiffStart: number,
  le: boolean,
  readU16: (off: number) => number,
  readU32: (off: number) => number,
  onTag: TagCallback
) {
  if (ifdOffset + 2 > data.length) return;

  const entryCount = readU16(ifdOffset);
  const base = ifdOffset + 2;

  for (let i = 0; i < entryCount; i++) {
    const entryOffset = base + i * 12;
    if (entryOffset + 12 > data.length) break;

    const tag = readU16(entryOffset);
    const type = readU16(entryOffset + 2);
    const count = readU32(entryOffset + 4);
    const valueOffset = entryOffset + 8;

    const value = readTagValue(
      data,
      type,
      count,
      valueOffset,
      tiffStart,
      le,
      readU16,
      readU32
    );
    if (value !== undefined) onTag(tag, value);
  }
}

// TIFF field type sizes
const TYPE_SIZE: Record<number, number> = {
  1: 1, // BYTE
  2: 1, // ASCII
  3: 2, // SHORT
  4: 4, // LONG
  5: 8, // RATIONAL (two LONGs)
  7: 1, // UNDEFINED
  9: 4, // SLONG
  10: 8, // SRATIONAL
};

function readTagValue(
  data: Uint8Array,
  type: number,
  count: number,
  valueOffset: number,
  tiffStart: number,
  le: boolean,
  readU16: (off: number) => number,
  readU32: (off: number) => number
): string | number | number[] | number[][] | undefined {
  const size = TYPE_SIZE[type];
  if (!size) return undefined;

  const totalSize = size * count;
  // If value fits in 4 bytes it's stored inline, otherwise at the pointed offset
  const dataOffset =
    totalSize <= 4 ? valueOffset : tiffStart + readU32(valueOffset);

  // ASCII string
  if (type === 2) {
    const chars: number[] = [];
    for (let i = 0; i < count; i++) {
      const c = data[dataOffset + i];
      if (c === 0) break;
      chars.push(c);
    }
    return String.fromCharCode(...chars);
  }

  // SHORT (single)
  if (type === 3 && count === 1) {
    return le ? readUint16LE(data, dataOffset) : readUint16BE(data, dataOffset);
  }

  // LONG (single)
  if (type === 4 && count === 1) {
    return le ? readUint32LE(data, dataOffset) : readUint32BE(data, dataOffset);
  }

  // SHORT (array)
  if (type === 3 && count > 1) {
    const arr: number[] = [];
    for (let i = 0; i < count; i++) {
      arr.push(
        le
          ? readUint16LE(data, dataOffset + i * 2)
          : readUint16BE(data, dataOffset + i * 2)
      );
    }
    return arr;
  }

  // RATIONAL (numerator/denominator pair) – single
  if (type === 5 && count === 1) {
    const num = le
      ? readUint32LE(data, dataOffset)
      : readUint32BE(data, dataOffset);
    const den = le
      ? readUint32LE(data, dataOffset + 4)
      : readUint32BE(data, dataOffset + 4);
    return [num, den];
  }

  // RATIONAL – array (used for GPS DMS triplets)
  if (type === 5 && count > 1) {
    const arr: number[][] = [];
    for (let i = 0; i < count; i++) {
      const off = dataOffset + i * 8;
      const num = le ? readUint32LE(data, off) : readUint32BE(data, off);
      const den = le
        ? readUint32LE(data, off + 4)
        : readUint32BE(data, off + 4);
      arr.push([num, den]);
    }
    return arr;
  }

  return undefined;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readUint16BE(data: Uint8Array, offset: number): number {
  return (data[offset] << 8) | data[offset + 1];
}
function readUint16LE(data: Uint8Array, offset: number): number {
  return (data[offset + 1] << 8) | data[offset];
}
function readUint32BE(data: Uint8Array, offset: number): number {
  return (
    ((data[offset] << 24) |
      (data[offset + 1] << 16) |
      (data[offset + 2] << 8) |
      data[offset + 3]) >>>
    0
  );
}
function readUint32LE(data: Uint8Array, offset: number): number {
  return (
    ((data[offset + 3] << 24) |
      (data[offset + 2] << 16) |
      (data[offset + 1] << 8) |
      data[offset]) >>>
    0
  );
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryStr = global.atob
    ? global.atob(base64)
    : Buffer.from(base64, 'base64').toString('binary');
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return bytes;
}

function rationalToFloat(rational: number[] | number): number {
  if (Array.isArray(rational) && rational.length === 2) {
    return rational[1] === 0 ? 0 : rational[0] / rational[1];
  }
  return Number(rational);
}

function formatRational(value: number[] | number): string {
  if (Array.isArray(value) && value.length === 2) {
    const [num, den] = value;
    if (den === 0) return '0';
    // Simplify e.g. 1/250
    const g = gcd(num, den);
    return `${num / g}/${den / g}`;
  }
  return String(value);
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function dmsToDecimal(dms: number[][], ref: string): number {
  if (dms.length < 3) return 0;
  const deg = rationalToFloat(dms[0]);
  const min = rationalToFloat(dms[1]);
  const sec = rationalToFloat(dms[2]);
  const decimal = deg + min / 60 + sec / 3600;
  return ref === 'S' || ref === 'W' ? -decimal : decimal;
}
