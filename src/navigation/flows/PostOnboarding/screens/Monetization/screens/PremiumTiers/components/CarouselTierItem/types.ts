import { ProductDetails, TierHeaderList } from '@api/v1/products/types';
import { SharedValue } from 'react-native-reanimated';

export type Props = {
  item: TierHeaderList;
  tierIndex: number;
  animationValue: SharedValue<number>;
  plans: ProductDetails[];
  renderHeaderTile: (props: { item: TierHeaderList }) => React.ReactElement;
  renderedTierwiseProducts: (
    plans: ProductDetails[],
    tierIndex: number
  ) => React.ReactNode;
  getShowTick: (itemName: string, tierIndex: number) => boolean;
  headerList: TierHeaderList[];
  visibleOfferings: { itemInfo: string; itemName: string }[];
  onPressInfoIcon: (itemName: string) => void;
  onPressUnlockMoreFeatures: (index: number, nudge_type: string) => void;
  selectedPlan?: ProductDetails;
};
