import { ButtonSize } from '@components/oasis/Button/IconButton/types';
import { Positions } from '@components/shared/SortableList/config';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';

export type Props = {
  selectedPhotos: Map<string, TransformedData>;
  onPressPlusBotton: () => void;
  onShuffleImages: (newPositions: Positions, oldPositions: Positions) => void;
  updatePhoto: (transformData: TransformedData) => void;
  isLoading: boolean;
  flow: 'underage' | 'onboarding';
};

export type CrossButtonProps = {
  onPress: () => void;
};

export type EditButtonProps = {
  onPress: () => void;
  size?: ButtonSize;
  iconSize?: number;
};

export type PlusButtonProps = {
  onPressPlusBotton: () => void;
  picState: TransformedData;
};

export type PlaceholderProps = {
  placeholderText: string;
};

export type RenderCardProps = {
  photoData: TransformedData;
  editPhoto: (transformData: TransformedData) => void;
  onPressPlusBotton: () => void;
  placeholderText: string;
  id?: string;
  index: number;
  isMainTagVisible: boolean;
};
