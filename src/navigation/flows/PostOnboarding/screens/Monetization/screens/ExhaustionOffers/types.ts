import { CompositeScreenProps } from '@react-navigation/native';
import { MonetizationFlowStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { ProductDetails } from '@api/v1/products/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<MonetizationFlowStackParamList, 'ExhaustionOffers'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export type OnClickPlan = (plan: ProductDetails, label: string) => void;

export type ErrorData = {
  message: string;
  code: string;
  isModalVisible: boolean;
};
