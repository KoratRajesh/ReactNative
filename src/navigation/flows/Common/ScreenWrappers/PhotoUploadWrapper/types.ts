export type Props = {
  navigateToWatchlist: () => void;
  navigateToSchmoozer: (profilePic: string) => void;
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
