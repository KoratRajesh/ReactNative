import 'react-native-get-random-values';

import * as Crypto from 'expo-crypto';
import { S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { Buffer } from 'buffer';
import RNFetchBlob from 'rn-fetch-blob';
const uploadImageToS3 = async ({
  filePath,
}: {
  type: string;
  base64: string;
  filePath: string;
}) => {
  const uriParts = filePath.split('.');
  const fileType = uriParts[uriParts.length - 1];

  const client = new S3Client({
    region: 'ap-south-1',
    credentials: {
      accessKeyId: 'AKIAU6GDXBIN5GHOF4UR',
      secretAccessKey: 'rXk9HqIHf5/DNyOF5ITTvyfsPTA71a9cyG35d1ol',
    },
  });

  const stream = await RNFetchBlob.fs.readFile(
    filePath.replace('file://', ''),
    'base64'
  );

  const buffer = Buffer.from(stream, 'base64');
  const uuid = Crypto.randomUUID();
  try {
    const upload = new Upload({
      client,
      params: {
        Bucket: 'schmooze-upload-test',
        Key: `${uuid}.${fileType}`, // Use the file name as the key
        Body: buffer, // The file data
        ContentType: ['jpg', 'jpeg', 'png', 'heic'].includes(fileType)
          ? `image/${filePath}`
          : `video/mp4`,
      },
      queueSize: 4, // Number of concurrent uploads
      partSize: 1024 * 1024 * 5, // Part size, at least 5MB
    });

    upload.on('httpUploadProgress', (progress) => {
      console.log('progress', progress);
    });
    try {
      const result = await upload.done();
      console.log('Upload successful:', result);
      return { url: result['Location'], awsId: result['Key'] };
    } catch (error) {
      console.error('Upload failed:', error);
      throw new Error('image upload failed');
    }
  } catch (e) {
    console.log(e);
  }
};

export { uploadImageToS3 };
