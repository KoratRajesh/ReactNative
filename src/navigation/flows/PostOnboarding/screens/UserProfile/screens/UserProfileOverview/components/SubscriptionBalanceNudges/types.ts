import { FastImageProps } from '@d11/react-native-fast-image';
import { PremiumItem } from '../../types';
import { PurchasableGroupTypes } from '@types';
export type ProductChipProps = {
  conunt: number;
  label: string;
  onPress: () => void;
  source: FastImageProps['source'];
};

export type NudgeCardProps = {
  cardIndex: number;
  title: string;
  userMedia: string;
  options: PremiumItem[];
  onPressChip: (
    groupType: PurchasableGroupTypes,
    isCardClick: boolean,
    allOptions: PremiumItem[],
    cardIndex: number,
    prodictIndex: number
  ) => void;
  showChip?: boolean;
  discountAvailable?: boolean;
  discount?: number;
  isSingleObject: boolean;
  isFullyVisible: boolean;
};

export type Props = {
  offerType: string;
  onSuccess?: (
    type: string,
    label: string,
    didBuyAnything?: boolean | undefined,
    count?: number | undefined
  ) => void;
  showChip?: boolean;
  discountAvailable?: boolean;
  discount?: number;
  isOfferActive: boolean;
};
