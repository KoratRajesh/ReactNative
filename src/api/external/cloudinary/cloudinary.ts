import Constants from 'expo-constants';

import { mapImageTypeToPreset } from './utils';

const CLOUDINARY_CLOUD_NAME = Constants.expoConfig.extra.cloudinaryCloudName;
const CLOUDINARY_DOMAIN = Constants.expoConfig.extra.cloudinaryDomain;

interface UploadImageAPIOptions {
  type: 'USER_PIC' | 'CHAT_IMAGE' | 'USER_MEME';
  base64: string;
}

const uploadImageToCloudinary = async ({
  type,
  base64,
}: UploadImageAPIOptions): Promise<string> => {
  // TODO: Use with useMutation of React Query.
  const formData = new FormData();
  formData.append('file', base64);
  formData.append('upload_preset', mapImageTypeToPreset(type));
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);

  const response = await fetch(`${CLOUDINARY_DOMAIN}/upload`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();
  return data.secure_url ?? data.url;
};

export { uploadImageToCloudinary };
