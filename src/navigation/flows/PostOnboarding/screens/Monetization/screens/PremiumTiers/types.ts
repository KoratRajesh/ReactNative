import { CompositeScreenProps } from '@react-navigation/native';
import { MonetizationFlowStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { ProductDetails } from '@api/v1/products/types';
import { FastImageProps } from '@d11/react-native-fast-image';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<MonetizationFlowStackParamList, 'PremiumTiers'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export type OfferingInfoProps = {
  type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES';
};

export type SelectedPlan = {
  id: string;
  label: string;
  productDetails: ProductDetails;
  isDisabled: boolean;
  price: number;
  selectedOfferId?: string;
  validityType?: string;
};

export type IncludeCellProps = {
  isHeader: boolean;
  tierIndex: number;
  itemName: string;
  title: string;
  isLastCell: boolean;
};

export type FeatureRowProps = {
  onPressInfo?: () => void;
  icon: FastImageProps['source'];
  text: string;
};
