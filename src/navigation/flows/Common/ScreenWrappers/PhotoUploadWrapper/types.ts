export type Props = {
  navigateToNextScreen: (profileImage: string) => void;
  navigateToCameraCapture: (callback: (uri: string) => void) => void;
  navigateToMediaPicker: ({
    maxLimit,
    onSelectPhotos,
    isOnboarding,
  }: {
    maxLimit: number;
    onSelectPhotos: (photos: string[]) => void;
    isOnboarding: boolean;
  }) => void;
  navigateToRejectedPhotoUpload: (
    canChallenge: boolean,
    profilePics: string[]
  ) => void;
  incognitoStatus: boolean;
  showPicker: boolean;
  flow: 'underage' | 'onboarding';
};

export type TransformedData = {
  cloudinary?: string;
  local: string;
  status: 'loading' | 'success' | 'failure' | 'initial';
  uuid: string;
  id?: number;
  externalId?: string;
  externalSource?: string;
  publicId?: string;
};
