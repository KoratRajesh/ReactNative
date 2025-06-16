import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MpiScreenStackParamList } from '../../types';
import { CompositeScreenProps } from '@react-navigation/native';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<MpiScreenStackParamList, 'PersonalityInsightsHome'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export enum PiFilterCategory {
  All = 'All',
  NotReviewed = 'Not reviewed',
  Relatable = 'Relatable',
  AddedToProfile = 'Added to profile',
}
