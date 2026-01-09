import { FastImageProps } from '@d11/react-native-fast-image';
import { PurchasableGroupTypes } from '@types';
import { PremiumItem } from '../../types';

export type PurchasableChipProps = {
  option: PremiumItem;
  onPress: () => void;
};

export type ProductChipProps = {
  conunt: number | string;
  label: string;
  onPress: () => void;
  source: FastImageProps['source'];
};

export type NudgeCardProps = {
  cardIndex: number;
  title: string;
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
  isCombo?: boolean;
  chipText?: string;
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
  discount?: number;
  isOfferActive: boolean;
};

export type PremiumChipProps = {
  onPress: () => void;
  premiumType?: PurchasableGroupTypes;
};
