import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { readExif, embedExif, logExif, diffExif } from './exifUtils';

interface ConvertToWebPOptions {
  imagePath: string;
  quality?: number; // 0 to 1, default 0.85
  maxWidth?: number;
  maxHeight?: number;
}

/**
 * Converts an image to WebP format using expo-image-manipulator.
 * Preserves EXIF metadata if present.
 *
 * @param options ConvertToWebPOptions
 * @returns Path to the converted WebP image
 */
export const convertToWebP = async ({
  imagePath,
  quality = 0.85,
  maxWidth,
  maxHeight,
}: ConvertToWebPOptions): Promise<string> => {
  try {
    // ── Phase 1: Extract EXIF from source JPEG ───────────────────────────
    const originalInfo = await FileSystem.getInfoAsync(imagePath);
    const originalSize = originalInfo.exists ? originalInfo.size || 0 : 0;

    const storedExif = await readExif(imagePath).catch(() => null);
    console.log(
      `[EXIF] convertToWebP — phase 1 (extract from JPEG): path=${imagePath} size=${(
        originalSize / 1024
      ).toFixed(2)} KB`
    );
    logExif('convertToWebP — phase 1: EXIF extracted from JPEG', storedExif);

    const actions: ImageManipulator.Action[] = [];
    if (maxWidth || maxHeight) {
      actions.push({ resize: { width: maxWidth, height: maxHeight } });
    }

    // ── Phase 2: Convert JPEG → WebP (strips EXIF) ───────────────────────
    const webpResult = await ImageManipulator.manipulateAsync(
      imagePath,
      actions,
      {
        compress: quality,
        format: ImageManipulator.SaveFormat.WEBP,
      }
    );
    const webpPath = webpResult.uri;

    const webpInfo = await FileSystem.getInfoAsync(webpPath);
    const webpSize = webpInfo.exists ? webpInfo.size || 0 : 0;
    console.log(
      `[EXIF] convertToWebP — phase 2 (JPEG→WebP): path=${webpPath} size=${(
        webpSize / 1024
      ).toFixed(2)} KB (saved ${((originalSize - webpSize) / 1024).toFixed(
        2
      )} KB)`
    );

    // ── Phase 3: Embed stored EXIF into WebP, verify no tags were lost ────
    if (storedExif) {
      await embedExif(webpPath, storedExif);
      const exifAfterWebP = await readExif(webpPath);
      logExif(
        'convertToWebP — phase 3: EXIF after embed into WebP',
        exifAfterWebP
      );

      const lostKeys = Object.keys(storedExif).filter(
        (k) => !(k in (exifAfterWebP ?? {}))
      );

      if (lostKeys.length === 0) {
        diffExif(
          'convertToWebP — JPEG EXIF vs WebP EXIF',
          storedExif,
          exifAfterWebP
        );
        return webpPath;
      }

      // ── Phase 4: WebP EXIF embedding failed — fallback to compressed JPEG
      console.warn(
        `[EXIF] convertToWebP — phase 4: WebP lost ${
          lostKeys.length
        } EXIF tags (${lostKeys.join(
          ', '
        )}). Falling back to compressed JPEG to preserve EXIF.`
      );
      const jpegResult = await ImageManipulator.manipulateAsync(
        imagePath,
        actions,
        {
          compress: quality,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );
      const jpegPath = jpegResult.uri;

      await embedExif(jpegPath, storedExif);
      const exifAfterJpeg = await readExif(jpegPath);
      logExif(
        'convertToWebP — phase 4: EXIF after embed into fallback JPEG',
        exifAfterJpeg
      );
      diffExif(
        'convertToWebP — JPEG EXIF vs fallback JPEG EXIF',
        storedExif,
        exifAfterJpeg
      );

      const jpegInfo = await FileSystem.getInfoAsync(jpegPath);
      const jpegSize = jpegInfo.exists ? jpegInfo.size || 0 : 0;
      console.log(
        `[EXIF] convertToWebP — phase 4 (fallback JPEG): path=${jpegPath} size=${(
          jpegSize / 1024
        ).toFixed(2)} KB (saved ${((originalSize - jpegSize) / 1024).toFixed(
          2
        )} KB)`
      );

      return jpegPath;
    }

    // No EXIF to preserve — return WebP as-is
    console.log(
      '[EXIF] convertToWebP — phase 3: no EXIF to embed (source had none), returning WebP'
    );
    return webpPath;
  } catch (error) {
    console.error('[EXIF] convertToWebP — error:', error);
    return imagePath;
  }
};
