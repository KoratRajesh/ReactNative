import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';

import { Buffer } from 'buffer';
import Constants from 'expo-constants';
import RNFetchBlob from 'rn-fetch-blob';
import axios from 'axios';
import { fetcher } from '../../utils';

const API_ORIGIN: string = Constants.expoConfig?.extra?.apiOrigin;

const FOLDER_MAP = {
  CHAT_IMAGE: 'chat',
  USER_PIC: 'user-media',
  POSE_VERIFICATION: 'user-verification-media',
  UGC_MEME: 'schoomzeApp/ugc-memes',
  SCHMOOZE_INSIGHTS: 'schmooze-insights',
};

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
  const folder = FOLDER_MAP[type];
  const uriParts = filePath.split('.');
  let fileType = uriParts[uriParts.length - 1];

  if (
    filePath.includes('ph://') ||
    filePath.includes('assets-library://') ||
    filePath.includes('content://')
  ) {
    const result = await manipulateAsync(filePath, [], {
      format: SaveFormat.JPEG,
    });
    filePath = result.uri;
    fileType = 'jpeg';
  }

  // 1. Get presigned URL from backend
  // _nonce makes each request unique so ApiClient deduplication doesn't collapse
  // concurrent uploads of the same file type (e.g. Promise.all for USER_PIC)
  const params = new URLSearchParams({
    folder,
    file_type: fileType,
    _nonce: Math.random().toString(36).slice(2),
  });
  if (mime) params.set('mime', mime);

  const { upload_url, key } = await fetcher<{
    upload_url: string;
    key: string;
  }>(`/media-svc/s3/presigned-upload/?${params.toString()}`);

  // 2. Read file and PUT directly to S3 (no auth headers)
  const cleanPath = filePath.replace('file://', '');
  const base64Data = await RNFetchBlob.fs.readFile(cleanPath, 'base64');
  const fileBuffer = Buffer.from(base64Data, 'base64');

  await axios.put(upload_url, fileBuffer, {
    headers: { 'x-amz-storage-class': 'INTELLIGENT_TIERING' },
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  });

  // 3. Build CDN URL from key (matches existing URL format)
  const cdnUrl =
    type === 'SCHMOOZE_INSIGHTS'
      ? `${API_ORIGIN}/v1/third-party/s3/assets/schmooze-media/${key}`
      : `${API_ORIGIN}/v1/third-party/s3/schmooze-media/${key.replaceAll(
          '/',
          '_'
        )}`;

  return { url: cdnUrl, awsId: key, filePath };
};

// TODO: change folder to 'chat-audio' and file_type to 'm4a' once the backend
//       whitelist is updated to support audio file types (currently rejects m4a).
//       Using 'mp4' as a workaround since m4a is an MPEG-4 audio-only container
//       and the backend accepts mp4. Both formats share the same container spec.
const AUDIO_FOLDER = 'chat';

const uploadAudioToS3 = async (uri: string): Promise<string> => {
  const params = new URLSearchParams({
    folder: AUDIO_FOLDER,
    file_type: 'mp4', // TODO: switch to 'm4a' when backend whitelist is updated
    _nonce: Math.random().toString(36).slice(2),
  });

  const { upload_url, key } = await fetcher<{
    upload_url: string;
    key: string;
  }>(`/media-svc/s3/presigned-upload/?${params.toString()}`);

  const cleanPath = uri.replace('file://', '');
  const base64Data = await RNFetchBlob.fs.readFile(cleanPath, 'base64');
  const fileBuffer = Buffer.from(base64Data, 'base64');

  await axios.put(upload_url, fileBuffer, {
    headers: { 'x-amz-storage-class': 'INTELLIGENT_TIERING' },
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  });

  return `${API_ORIGIN}/v1/third-party/s3/schmooze-media/${key.replaceAll('/', '_')}`;
};

export { uploadAudioToS3, uploadImageToS3 };
