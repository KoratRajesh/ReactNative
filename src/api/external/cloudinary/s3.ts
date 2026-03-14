import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

import * as Crypto from 'expo-crypto';

import { S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { convertToWebP, embedExif, logExif, readExif } from '@utils';
import { Buffer } from 'buffer';
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system';
import RNFetchBlob from 'rn-fetch-blob';
import { ReadableStream } from 'web-streams-polyfill';

globalThis.ReadableStream = ReadableStream;

const API_ORIGIN: string = Constants.expoConfig?.extra?.apiOrigin;
const client = new S3Client({
  region: 'ap-south-1',
  credentials: {
    accessKeyId: 'AKIAU6GDXBIN5GHOF4UR',
    secretAccessKey: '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',
  },
});
const uploadImageToS3 = async ({
  filePath,
  type,
  mime,
}: {
  type:
    | 'CHAT_IMAGE'
    | 'USER_PIC'
    | 'POSE_VERIFICATION'
    | 'UGC_MEME'
    | 'SCHMOOZE_INSIGHTS';

  filePath: string;
  mime?: string;
}) => {
  const mapping = {
    CHAT_IMAGE: 'chat',
    USER_PIC: 'user-media',
    POSE_VERIFICATION: 'user-verification-media',
    UGC_MEME: 'schoomzeApp/ugc-memes',
    SCHMOOZE_INSIGHTS: 'schmooze-insights',
  };

  const folder = mapping[type];
  const uuid = Crypto.randomUUID();

  // If we are uploading an image from a local path, optimize it to WebP first
  const isImage =
    !mime ||
    mime.startsWith('image/') ||
    ['jpg', 'jpeg', 'png', 'heic', 'webp', 'heif'].some((ext) =>
      filePath.toLowerCase().endsWith(ext)
    );

  let finalFilePath = filePath;
  let finalMime = mime;
  let fileType = filePath.split('.').pop() || 'jpg';

  if (isImage) {
    // 1. Log EXIF of the original file before any processing
    const exifOriginal = await readExif(filePath);
    logExif(`[s3] original file (${type})`, exifOriginal);

    if (
      filePath.includes('ph://') ||
      filePath.includes('assets-library://') ||
      filePath.includes('content://')
    ) {
      const cachePath = `${FileSystem.cacheDirectory}${uuid}.${
        fileType || 'jpg'
      }`;
      await FileSystem.copyAsync({ from: filePath, to: cachePath });
      finalFilePath = cachePath;
      // 2. Re-embed EXIF into the cached copy, then verify
      if (exifOriginal) {
        await embedExif(finalFilePath, exifOriginal);
      }
      const exifAfterCopy = await readExif(finalFilePath);
      logExif('[s3] after ph:// → cache copy + re-embed', exifAfterCopy);
    }

    // 3. Convert to WebP if not already processed by MediaPicker.
    //    MediaPicker pre-converts all files (WebP or JPEG fallback when EXIF
    //    embedding into WebP fails). Both land in the ImageManipulator cache,
    //    so skip re-conversion for those to avoid a wasteful double pass.
    const isPreConverted =
      finalFilePath.toLowerCase().endsWith('.webp') ||
      finalFilePath.includes('ImageManipulator');
    if (!isPreConverted) {
      console.log('[EXIF] s3 — converting to WebP:', finalFilePath);
      finalFilePath = await convertToWebP({ imagePath: finalFilePath });
    } else {
      console.log(
        '[EXIF] s3 — already processed, skipping conversion:',
        finalFilePath
      );
    }

    // 4. Log EXIF of the final file just before upload
    const exifFinal = await readExif(finalFilePath);
    logExif('[s3] final file just before S3 upload', exifFinal);

    // Update extension since convertToWebP might have changed it
    fileType = finalFilePath.split('.').pop() || 'jpg';
    // Update mime type based on actual resulting file type
    if (fileType.toLowerCase() === 'webp') {
      finalMime = 'image/webp';
    } else if (['jpg', 'jpeg'].includes(fileType.toLowerCase())) {
      finalMime = 'image/jpeg';
    }
  }

  const cleanFilePath = finalFilePath.replace('file://', '');

  // Create a ReadableStream from the file using chunks to avoid memory issues
  const fileStream = new ReadableStream({
    async start(controller) {
      try {
        // Create a native stream that reads in chunks
        const readStream = await RNFetchBlob.fs.readStream(
          cleanFilePath,
          'base64',
          1024 * 1024 // 1MB chunks
        );

        readStream.open();

        // Listen for data chunks
        readStream.onData((base64Chunk: string) => {
          const chunk = Buffer.from(base64Chunk, 'base64');
          controller.enqueue(chunk);
        });

        // Handle stream end
        readStream.onEnd(() => {
          controller.close();
        });

        // Handle errors
        readStream.onError((error: Error) => {
          controller.error(error);
        });
      } catch (error) {
        controller.error(error);
      }
    },
  });

  try {
    const upload = new Upload({
      client,
      params: {
        Bucket: 'schmooze-media',
        Key: `${folder}/${uuid}.${
          finalMime ? finalMime.split('/')[1] : fileType
        }`, // Use the file name as the key
        Body: fileStream, // Stream the file data
        ContentType: finalMime
          ? finalMime
          : ['jpg', 'jpeg', 'png', 'heic', 'webp', 'heif'].includes(
              fileType.toLowerCase()
            )
          ? `image/${fileType}`
          : `video/${fileType}`,
        StorageClass: 'INTELLIGENT_TIERING',
      },
      queueSize: 4, // Number of concurrent uploads
      partSize: 1024 * 1024 * 5, // Part size, 5MB (minimum for S3)
    });

    upload.on('httpUploadProgress', (progress) => {
      console.log('progress', progress);
    });
    try {
      const result = await upload.done();

      if (type === 'SCHMOOZE_INSIGHTS') {
        return {
          url: `${API_ORIGIN}/v1/third-party/s3/assets/schmooze-media/${folder}/${uuid}.${
            finalMime ? finalMime.split('/')[1] : fileType
          }`,
          awsId: result['Key'],
          filePath: finalFilePath,
        };
      }
      console.log('>>image', {
        url: `${API_ORIGIN}/v1/third-party/s3/schmooze-media/${folder.replaceAll(
          '/',
          '_'
        )}_${uuid}.${finalMime ? finalMime.split('/')[1] : fileType}`,
        awsId: result['Key'],
        filePath: finalFilePath,
      });
      return {
        url: `${API_ORIGIN}/v1/third-party/s3/schmooze-media/${folder.replaceAll(
          '/',
          '_'
        )}_${uuid}.${finalMime ? finalMime.split('/')[1] : fileType}`,
        awsId: result['Key'],
        filePath: finalFilePath,
      };
    } catch (error) {
      throw new Error('image upload failed', { cause: error });
    }
  } catch (e) {
    console.log(e);
  }
};

export { uploadImageToS3 };
