import Constants from 'expo-constants';

import { mapImageTypeToPreset } from './utils';

import { UploadImageAPIOptions } from './types';

const CLOUDINARY_CLOUD_NAME: string =
  Constants.expoConfig?.extra?.cloudinaryCloudName;
const CLOUDINARY_DOMAIN: string = Constants.expoConfig?.extra?.cloudinaryDomain;

const uploadImageToCloudinary = async ({
  abortSignal,
  type,
  filePath,
}: UploadImageAPIOptions) => {
  const formData = new FormData();
  formData.append('file', {
    name: 'file',
    uri: filePath,
    type: 'image/png',
  } as any);

  formData.append('upload_preset', mapImageTypeToPreset(type));
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);
  console.log(formData);

  const RETRY_COUNT = 3;
  let attempts = 0;

  while (attempts < RETRY_COUNT) {
    try {
      const response = await fetch(`${CLOUDINARY_DOMAIN}/upload`, {
        method: 'POST',
        body: formData,
        signal: abortSignal,
      });

      if (!response.ok) {
        throw new Error('Failed to upload image to Cloudinary');
      }

      const data = await response.json();
      return data.secure_url ?? data.url;
    } catch (error) {
      attempts++;
      if (attempts >= RETRY_COUNT) {
        throw new Error(
          'Failed to upload image to Cloudinary after 2 attempts'
        );
      }
    }
  }
};

export { uploadImageToCloudinary };
