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
  title: string;
  userMedia: string;
  options: PremiumItem[];
  onPressChip: (groupType: PurchasableGroupTypes) => void;
  showChip?: boolean;
  discountAvailable?: boolean;
  discount?: number;
  isSingleObject: boolean;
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
};
