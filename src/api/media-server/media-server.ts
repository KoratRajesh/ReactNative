import { fetcher, getHeaders } from '../utils';
import { mapImageTypeToPreset } from '../external/cloudinary/utils';
import Constants from 'expo-constants';
import type {
  ImageFetcherResponse,
  UploadImageResponse,
  UploadToServerArgs,
} from './types';
import { uploadImageToS3 } from '@api';

// Get the cloud name and domain from Expo config
const CLOUDINARY_CLOUD_NAME: string =
  Constants.expoConfig?.extra?.cloudinaryCloudName;
const CLOUDINARY_DOMAIN: string = Constants.expoConfig?.extra?.cloudinaryDomain;

// Media server URL
const MEDIA_SERVER_URL = 'https://media-server.schmooze.tech';

/**
 * Uploads an image to the server.
 *
 * @param authToken - The authentication token.
 * @param type - Preset for cloudinary ['USER_PIC' | 'CHAT_IMAGE' | 'USER_MEME'].
 * @param filePath - The file path of the image.
 * @param uploadToMsServer - A flag indicating whether to upload to the Media Server or Cloudinary.
 * @returns A promise that resolves to the upload ID and URL metadata.
 * @throws An error if the image fails to upload to both the Media Server and Cloudinary.
 */
export const uploadImageToServer = async ({
  authToken,
  type,
  filePath,
  uploadToMsServer,
  uploadToS3Server,
}: UploadToServerArgs): Promise<UploadImageResponse> => {
  const formData = new FormData();
  formData.append('file', {
    name: 'file',
    uri: filePath,
    type: 'image/png',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  // Append the upload preset and cloud name to the FormData object
  formData.append('upload_preset', mapImageTypeToPreset(type));
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);

  // Set the endpoint and server URL based on the uploadToMsServer flag
  const endpoint = uploadToMsServer ? '/upload/pose_verification' : '/upload';
  const serverUrl = uploadToMsServer ? MEDIA_SERVER_URL : CLOUDINARY_DOMAIN;

  if (uploadToS3Server) {
    const response = await uploadImageToS3({
      filePath,
      type: 'POSE_VERIFICATION',
    });
    return {
      upload_id: response?.awsId,
      uploadedFrom: 'cloudinary',
      url_meta: response?.url,
    };
  }

  try {
    // Make a POST request to the server using the fetcher function
    const response = await fetcher<ImageFetcherResponse>(
      endpoint,
      {
        method: 'POST',
        body: formData,
        headers: getHeaders({ authToken, media: true }),
      },
      serverUrl
    );

    // Return the upload ID and URL metadata
    return {
      upload_id: uploadToMsServer ? response.upload_id : response.public_id,
      url_meta: uploadToMsServer
        ? response.url_meta
        : response.secure_url ?? response.url,
      uploadedFrom: uploadToMsServer ? 'media-server' : 'cloudinary',
    };
  } catch (mediaServerError) {
    // Log the media server error
    console.error(`Media Server error: ${mediaServerError.message}`);
    if (uploadToMsServer) {
      // Retry with Cloudinary
      try {
        // Make a POST request to Cloudinary
        const cloudinaryResponse = await fetch(`${CLOUDINARY_DOMAIN}/upload`, {
          method: 'POST',
          body: formData,
        });
        const response = await cloudinaryResponse.json();
        // Return the upload ID and URL metadata
        return {
          upload_id: response?.public_id,
          url_meta: response?.secure_url ?? response?.url,
          uploadedFrom: 'cloudinary',
        };
      } catch (cloudinaryError) {
        // Log the Cloudinary error
        console.error(`Cloudinary error: ${cloudinaryError.message}`);
        throw new Error(
          'Failed to upload image to both Media Server and Cloudinary'
        );
      }
    } else {
      throw new Error(
        'Failed to upload image to both Media Server and Cloudinary'
      );
    }
  }
};
