import Constants from 'expo-constants';

const cloudinaryPresets: Record<string, string> =
  Constants.expoConfig?.extra?.cloudinaryPresets;
export type Presets = 'USER_PIC' | 'CHAT_IMAGE' | 'USER_MEME';
const mapImageTypeToPreset = (
  type: 'USER_PIC' | 'CHAT_IMAGE' | 'USER_MEME'
) => {
  switch (type) {
    case 'CHAT_IMAGE':
      return cloudinaryPresets.chat;
    case 'USER_PIC':
      return cloudinaryPresets.userPics;
    case 'USER_MEME':
      return cloudinaryPresets.userMemes;
  }
};

export default mapImageTypeToPreset;
