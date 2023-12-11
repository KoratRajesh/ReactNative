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
  console.log(filePath, uriParts, fileType);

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
      console.log(response);
      if (!response.ok) {
        console.log(response);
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
/**
 * import Constants from 'expo-constants';

import { mapImageTypeToPreset } from './utils';

import { UploadImageAPIOptions } from './types';
import { InstagramMediaItem } from '@hooks';
import { getHeaders } from '@api/utils';
import { StorageKeys, primitiveStorage } from '@storage';
const auth = primitiveStorage.getString(StorageKeys.AuthToken);
const CLOUDINARY_CLOUD_NAME: string =
  Constants.expoConfig?.extra?.cloudinaryCloudName;
const CLOUDINARY_DOMAIN: string = Constants.expoConfig?.extra?.cloudinaryDomain;
async function uploadImage(url, formData) {
  const response = await fetch(url, {
    method: 'POST',
    body: formData,
    headers: getHeaders({ authToken: auth, media: true }),
  });

  if (!response.ok) {
    throw new Error(`Failed to upload image: ${response.statusText}`);
  }

  const data = await response.json();
  return data;
}
const uploadImageToCloudinary = async ({ base64, type, filePath }) => {
  console.log(base64[0]);
  const formData = new FormData();
  formData.append('file', {
    name: 'file',
    uri: filePath,
    type: 'image/png',
  } as any);

  formData.append('upload_preset', mapImageTypeToPreset(type));
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);

  try {
    const response = await uploadImage(
      'https://media-server.schmooze.tech/upload/pose_verification',
      formData
    );

    return response;
  } catch (mediaServerError) {
    console.error(`Media Server error: ${mediaServerError.message}`);

    // Retry with Cloudinary
    try {
      const cloudinaryResponse = await uploadImage(
        `${CLOUDINARY_DOMAIN}/upload`,
        formData
      );

      return cloudinaryResponse;
    } catch (cloudinaryError) {
      console.error(`Cloudinary error: ${cloudinaryError.message}`);
      throw new Error(
        'Failed to upload image to both Media Server and Cloudinary'
      );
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

 */
