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
};

export type PlusButtonProps = {
  onPressPlusBotton: () => void;
  picState: TransformedData;
  isGroupA: boolean;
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
  isGroupA: boolean;
};
