import { Positions } from '@components/shared/SortableList/config';

export type Props = {
  onTapRemoveInsite: () => void;
  onTaoAddInsights: () => void;
  onShuffleImages: (newPositions: Positions, oldPositions: Positions) => void;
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

export type CrossButtonProps = {
  onPress: () => void;
};

export type PlusButtonProps = {
  onTaoAddInsights: () => void;
};

export type RenderCardProps = {
  onTapRemove: () => void;
  onTapAdd: () => void;
  id?: boolean;
};
