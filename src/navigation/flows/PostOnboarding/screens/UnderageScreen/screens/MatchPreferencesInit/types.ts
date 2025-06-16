import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UnderageScreenStackParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UnderageScreenStackParamList, 'MatchPreferencesInit'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type CategorySeedNavigationProp = Props['navigation'];
