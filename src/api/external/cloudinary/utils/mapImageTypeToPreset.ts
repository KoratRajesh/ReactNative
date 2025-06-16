import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { CloudinaryConfig } from '@types';

export type Presets = 'USER_PIC' | 'CHAT_IMAGE' | 'USER_MEME';
const mapImageTypeToPreset = (
  type: 'USER_PIC' | 'CHAT_IMAGE' | 'USER_MEME'
) => {
  const precloudinaryData =
    primitiveStorage.getString(MetaInfoStorageKeys.CloudinaryKeys) || '';
  const parsedData: CloudinaryConfig = JSON.parse(precloudinaryData);
  switch (type) {
    case 'CHAT_IMAGE':
      return parsedData.cloudinaryPresets.chat.prod;
    case 'USER_PIC':
      return parsedData.cloudinaryPresets.userPics.prod;
    case 'USER_MEME':
      return parsedData.cloudinaryPresets.userMemes.prod;
  }
};

export default mapImageTypeToPreset;
