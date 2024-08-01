export type Props = {
  canChallenge: boolean;
  profilePics: string[];
  navigateToCSChat: (pic: string) => void;
  navigateToIncognito: () => void;
  navigateToNextScreen: (pic: string) => void;
  navigatePhotoUplaod: () => void;
};
