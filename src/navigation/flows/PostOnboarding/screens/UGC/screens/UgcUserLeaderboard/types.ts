import { CompositeScreenProps } from '@react-navigation/native';
import { UGCScreenStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UGCScreenStackParamList, 'UgcUserLeaderboard'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type CategorySeedNavigationProp = Props['navigation'];
