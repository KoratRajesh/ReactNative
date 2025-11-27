export type Props = {
  name: string;
  photoUrl: string;
  userId: number;
  onClose: () => void;
  onPressImproveProfile: () => void;
  totalPhotos: number;
  totalPrompts: number;
};
