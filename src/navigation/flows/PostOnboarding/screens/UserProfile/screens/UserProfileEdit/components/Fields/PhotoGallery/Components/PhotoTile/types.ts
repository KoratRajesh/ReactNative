import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { Positions } from '../Chrome/Config';

export type Props = {
  selectedPhotos: Map<string, TransformedData>;
  onPressPlusBotton: () => void;
  onShuffleImages: (positions: Positions) => void;
  updatePhoto: (transformData: TransformedData) => void;
  isLoading: boolean;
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
  isLoading: boolean;
  id?: string;
};
