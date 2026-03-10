import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

import * as Crypto from 'expo-crypto';

import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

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
    const ref = await ImageManipulator.manipulate(filePath).renderAsync();
    const result = await ref.saveAsync({ format: SaveFormat.JPEG });
    filePath = result.uri;
    fileType = 'jpeg';
  }

  if (isAssetLibraryPath) {
    const ref = await ImageManipulator.manipulate(filePath).renderAsync();
    const result = await ref.saveAsync({ format: SaveFormat.JPEG });
    filePath = result.uri;
    fileType = 'jpeg';
  }

  if (isContentPath) {
    const ref = await ImageManipulator.manipulate(filePath).renderAsync();
    const result = await ref.saveAsync({ format: SaveFormat.JPEG });
    filePath = result.uri;
    fileType = 'jpeg';
  }

  // Compress image to under 1MB if needed
  const imageTypes = ['jpg', 'jpeg', 'png', 'heic', 'webp', 'heif'];
  if (imageTypes.includes(fileType)) {
    const MAX_SIZE = 1024 * 1024; // 1MB
    const tempCleanPath = filePath.replace('file://', '');
    const stats = await RNFetchBlob.fs.stat(tempCleanPath);

    if (stats.size > MAX_SIZE) {
      let quality = Math.min(0.9, MAX_SIZE / stats.size);
      let compressedUri = filePath;

      while (quality > 0) {
        const ref = await ImageManipulator.manipulate(
          compressedUri
        ).renderAsync();
        const result = await ref.saveAsync({
          format: SaveFormat.JPEG,
          compress: quality,
        });
        const newStats = await RNFetchBlob.fs.stat(
          result.uri.replace('file://', '')
        );
        compressedUri = result.uri;
        if (newStats.size <= MAX_SIZE) break;
        quality = Math.max(0, quality - 0.1);
      }

      filePath = compressedUri;
      fileType = 'jpeg';
    }
  }

  const uuid = Crypto.randomUUID();
  const cleanFilePath = filePath.replace('file://', '');

  // Create a ReadableStream from the file using chunks to avoid memory issuese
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
