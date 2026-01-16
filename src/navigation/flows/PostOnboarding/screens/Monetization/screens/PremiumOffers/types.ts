import { CompositeScreenProps } from '@react-navigation/native';
import { MonetizationFlowStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<MonetizationFlowStackParamList, 'PremiumOffers'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export type OfferingInfoProps = {
  type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES';
};

export type PriceCardInfoProps = {
  onPressCard: () => void;
  isSelected: boolean;
  originalPrice: number;
  offerPrice: number;
  duration: string;
  title: string;
};
