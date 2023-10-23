import { InstagramMediaItem } from '@hooks';

export type Props = {
  onClose: () => void;
  isOnboarding: boolean;
  maxLimit: number;
  onPressSelect: (items: InstagramMediaItem[]) => void;
};
