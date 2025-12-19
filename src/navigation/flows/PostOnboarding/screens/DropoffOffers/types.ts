import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { ProductDetails } from '@api/v1/products/types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'DropoffOffers'
>;

export type NavigationProp = Props['navigation'];

export type OnClickPlan = (plan: ProductDetails, label: string) => void;

export type PriceCardInfoProps = {
  onPressCard: () => void;
  isSelected: boolean;
  originalPrice: number;
  offerPrice: number;
  duration: string;
  title: string;
};
