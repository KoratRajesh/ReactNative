import { Positions } from '@components/shared/SortableList/config';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';

export type Props = {
  selectedPhotos: Map<string, TransformedData>;
  onPressPlusBotton: () => void;
  onShuffleImages: (newPositions: Positions, oldPositions: Positions) => void;
  updatePhoto: (transformData: TransformedData) => void;
  isLoading: boolean;
  presentUnclearPhotoSheet: (
    uri: string,
    flow: 'verification' | 'non-human'
  ) => void;
};

export type CrossButtonProps = {
  onPress: () => void;
};

export type EditButtonProps = {
  onPress: () => void;
};

export type PlusButtonProps = {
  picState: TransformedData;
};

export type RenderCardProps = {
  photoData: TransformedData;
  editPhoto: (transformData: TransformedData) => void;
  onPressPlusBotton: () => void;
  placeholderText: string;
  isLoading: boolean;
  id?: string;
  index: number;
  isMainTagVisible: boolean;
  showAiMode: boolean;
  is_profile_verified: boolean;
  is_ai_for_profile_purchased: boolean;
};
