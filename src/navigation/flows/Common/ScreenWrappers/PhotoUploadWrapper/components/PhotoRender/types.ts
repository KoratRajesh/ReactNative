import type { TransformedData } from '../../types';

export type Props = {
  selectedPhotos: Map<string, TransformedData>;
  onPressPlusBotton: () => void;
  updatePhoto: (transformData: TransformedData) => void;
  isOnboarding?: boolean;
};

export type CrossButtonProps = {
  onPress: () => void;
};

export type EditButtonProps = {
  onPress: () => void;
};

export type PlusButtonProps = {
  onPressPlusBotton: () => void;
  picState: TransformedData;
};

export type RenderCardProps = {
  photoData: TransformedData;
  editPhoto: (transformData: TransformedData) => void;
  onPressPlusBotton: () => void;
};
