import { CompositeScreenProps } from '@react-navigation/native';
import { MonetizationFlowStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<MonetizationFlowStackParamList, 'WeekendOffer'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];
