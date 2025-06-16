import type { Presets as CloudinaryPresets } from '../external/cloudinary/utils/mapImageTypeToPreset';

export type UploadImageResponse = {
  upload_id?: string;
  url_meta?: string;
  uploadedFrom?: 'media-server' | 'cloudinary' | 'aws';
};

export type UploadToServerArgs = {
  authToken: string;
  type: CloudinaryPresets;
  filePath: string;
  uploadToMsServer: boolean;
  uploadToS3Server: boolean;
};

export type ImageFetcherResponse = {
  upload_id?: string;
  public_id?: string;
  secure_url?: string;
  url?: string;
  url_meta?: string;
};
