import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import { CloudinaryConfig } from '@types';
import { InstagramMediaItem } from '@hooks';
import { mapImageTypeToPreset } from './utils';

const uploadInstagramImageToCloudinary = async ({
  item,
}: {
  item: InstagramMediaItem;
}) => {
  const precloudinaryData =
    primitiveStorage.getString(MetaInfoStorageKeys.CloudinaryKeys) || '';
  const parsedData: CloudinaryConfig = JSON.parse(precloudinaryData);
  const formData = new FormData();
  formData.append('file', item.media_url);

  formData.append('upload_preset', mapImageTypeToPreset('USER_PIC'));
  formData.append('cloud_name', parsedData.cloudName);

  const RETRY_COUNT = 3;
  let attempts = 0;

  while (attempts < RETRY_COUNT) {
    try {
      const response = await fetch(`${parsedData.cloudinaryDomain}/upload`, {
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

export { uploadInstagramImageToCloudinary };
