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
}: UploadImageAPIOptions): Promise<string> => {
  // TODO: Use with useMutation of React Query.
  const formData = new FormData();
  formData.append('file', {
    name: 'file',
    uri: filePath,
    type: 'image/png',
  } as any);

  formData.append('upload_preset', mapImageTypeToPreset(type));
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);
  console.log(formData);
  const response = await fetch(`${CLOUDINARY_DOMAIN}/upload`, {
    method: 'POST',
    body: formData,
    signal: abortSignal,
  });

  if (!response.ok) {
    throw new Error('Failed to upload image to Cloudinary', {
      cause: response.body,
    });
  }

  const data = await response.json();
  return data.secure_url ?? data.url;
};

export { uploadImageToCloudinary };
