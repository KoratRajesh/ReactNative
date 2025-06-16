export type Props = {
  navigateToCreateHandle: () => void;
  navigateToMemeProfile: () => void;
  navigateToAddMemes: (
    images: {
      path: string;
      mime: string;
    }[]
  ) => void;
  flow: 'user_profile' | 'edit_profile';
  profileMemesCount?: number;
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
