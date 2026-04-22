import { Dispatch, SetStateAction } from 'react';

export type Props = {
  canChallenge: boolean;
  profilePics: string[];
  navigateToCSChat: (rejectedMessageText: string) => void;
  navigateToIncognito: () => void;
  navigateToNextScreen: (pic: string) => void;
  navigatePhotoUplaod: () => void;

  onCameraPress: () => Promise<void>;
  onGalleryPress: () => Promise<void>;
  setOperation?: Dispatch<SetStateAction<'ADD' | 'UPDATE'>>;
};
