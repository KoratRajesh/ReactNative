import { UgcUser } from '@types';

export type Props = {
  parent: 'meme swipe' | 'user profile';
  user: UgcUser;
  navigateToCreateHandle: () => void;
  navigateToMemeProfile: () => void;
  navigateToAddMemes: (
    images: {
      path: string;
      mime: string;
      data: string;
    }[]
  ) => void;
};
export type CreateHandleButtonProps = {
  navigateToCreateHandle: () => void;
};

export type UploadMemesButtonProps = {
  onPressUpload: () => void;
};

export type FeaturedCreatorFlowProps = {
  hasHandle: boolean;
  navigateToCreateHandle: () => void;
  onPressUpload: () => void;
};
