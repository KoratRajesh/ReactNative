import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

import * as Crypto from 'expo-crypto';

import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';
import { readExifFromPath } from '@utils/media/exifUtils';

import { S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { Buffer } from 'buffer';
import Constants from 'expo-constants';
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
  // Read and log EXIF data from the original file path
  try {
    const exif = await readExifFromPath(filePath);
    console.log('[uploadImageToS3] EXIF data:', JSON.stringify(exif, null, 2));
  } catch (exifErr) {
    console.warn('[uploadImageToS3] Could not read EXIF data:', exifErr);
  }

  const mapping = {
    CHAT_IMAGE: 'chat',
    USER_PIC: 'user-media',
    POSE_VERIFICATION: 'user-verification-media',
    UGC_MEME: 'schoomzeApp/ugc-memes',
    SCHMOOZE_INSIGHTS: 'schmooze-insights',
  };

  const folder = mapping[type];
  const uriParts = filePath.split('.');
  let fileType = uriParts[uriParts.length - 1];

  const isPhotoLibraryPath = filePath.includes('ph://');

  const isAssetLibraryPath = filePath.includes('assets-library://');
  const isContentPath = filePath.includes('content://');

  if (isPhotoLibraryPath) {
    const result = await manipulateAsync(filePath, [], {
      format: SaveFormat.JPEG,
    });
    filePath = result.uri;
    fileType = 'jpeg';
  }

  if (isAssetLibraryPath) {
    const result = await manipulateAsync(filePath, [], {
      format: SaveFormat.JPEG,
    });
    filePath = result.uri;
    fileType = 'jpeg';
  }

  if (isContentPath) {
    const result = await manipulateAsync(filePath, [], {
      format: SaveFormat.JPEG,
    });
    filePath = result.uri;
    fileType = 'jpeg';
  }

  const uuid = Crypto.randomUUID();
  const cleanFilePath = filePath.replace('file://', '');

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
        Key: `${folder}/${uuid}.${mime ? mime.split('/')[1] : fileType}`, // Use the file name as the key
        Body: fileStream, // Stream the file data
        ContentType: mime
          ? mime
          : ['jpg', 'jpeg', 'png', 'heic', 'webp', 'heif'].includes(fileType)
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
            mime ? mime.split('/')[1] : fileType
          }`,
          awsId: result['Key'],
          filePath,
        };
      }

      return {
        url: `${API_ORIGIN}/v1/third-party/s3/schmooze-media/${folder.replaceAll(
          '/',
          '_'
        )}_${uuid}.${mime ? mime.split('/')[1] : fileType}`,
        awsId: result['Key'],
        filePath,
      };
    } catch (error) {
      throw new Error('image upload failed', { cause: error });
    }
  } catch (e) {
    console.log(e);
  }
};

export { uploadImageToS3 };
