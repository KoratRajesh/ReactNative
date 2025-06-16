import { MemeInsight } from '@api/v1/meme-insights/types';
import { Positions } from '@components/shared/SortableList/config';

export type Props = {
  insights: MemeInsight[];
  onTapRemoveInsite: (insightId: number) => void;
  onTapAddInsights: () => void;
  onShuffleInsights: (newPositions: Positions, oldPositions: Positions) => void;
  isLoading: boolean;
  showAddCard: boolean;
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
  id: string;
  index: number;
  insightData: MemeInsight;
  onTapAdd: () => void;
  onTapRemove: () => void;
};
