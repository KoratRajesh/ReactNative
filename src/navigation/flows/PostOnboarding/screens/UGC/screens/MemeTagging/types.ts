import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UGCScreenStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UGCScreenStackParamList, 'MemeTagging'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type MemeTaggingNavigationProp = Props['navigation'];
