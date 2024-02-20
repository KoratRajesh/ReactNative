import Constants from 'expo-constants';

import { mapImageTypeToPreset } from './utils';

import { UploadImageAPIOptions } from './types';
import { InstagramMediaItem } from '@hooks';

const CLOUDINARY_CLOUD_NAME: string =
  Constants.expoConfig?.extra?.cloudinaryCloudName;
const CLOUDINARY_DOMAIN: string = Constants.expoConfig?.extra?.cloudinaryDomain;

const uploadImageToCloudinary = async ({
  abortSignal,
  type,
  filePath,
}: UploadImageAPIOptions) => {
  const uriParts = filePath.split('.');
  const fileType = uriParts[uriParts.length - 1];

  const formData = new FormData();
  formData.append('file', {
    name: 'file',
    uri: filePath,
    type: `image/${fileType}`,
  } as any);

  formData.append('upload_preset', mapImageTypeToPreset(type));
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);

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
      return {
        url: data.secure_url ?? data.url,
        publicId: data.public_id,
        filePath: filePath,
      };
    } catch (error) {
      console.log(error);
      attempts++;
      if (attempts >= RETRY_COUNT) {
        throw new Error(
          'Failed to upload image to Cloudinary after 2 attempts'
        );
      }
    }
  }
};

const uploadInstagramImageToCloudinary = async ({
  item,
}: {
  item: InstagramMediaItem;
}) => {
  const formData = new FormData();
  formData.append('file', item.media_url);

  formData.append('upload_preset', mapImageTypeToPreset('USER_PIC'));
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);

  const RETRY_COUNT = 3;
  let attempts = 0;

  while (attempts < RETRY_COUNT) {
    try {
      const response = await fetch(`${CLOUDINARY_DOMAIN}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload image to Cloudinary');
      }

      const data = await response.json();
      return {
        url: data.secure_url ?? data.url,
        publicId: data.public_id,
        item: item,
      };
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

const uploadToCloudinaryWithProgress = async ({
  type,
  filePath,
}: UploadImageAPIOptions) => {
  const xhr = new XMLHttpRequest();
  xhr.open(
    'POST',
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`,
    true
  );
  xhr.setRequestHeader('Content-Type', 'multipart/form-data');
  xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
  const formData = new FormData();
  formData.append('file', {
    name: 'file',
    uri: filePath,
    type: 'image/png',
  } as any);

  formData.append('upload_preset', mapImageTypeToPreset(type));
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);
  xhr.upload.addEventListener(
    'progress',
    function (e) {
      if (e.lengthComputable) {
        const percentComplete = (e.loaded / e.total) * 100;
        console.log(percentComplete);
      }
    },
    false
  );

  xhr.send(formData);
};

export {
  uploadImageToCloudinary,
  uploadToCloudinaryWithProgress,
  uploadInstagramImageToCloudinary,
};
