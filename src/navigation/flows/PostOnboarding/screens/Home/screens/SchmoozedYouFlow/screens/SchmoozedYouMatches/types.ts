import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SchmoozedYouFlowStackParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<SchmoozedYouFlowStackParamList, 'SchmoozedYouMatches'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type SchmoozedYouMatchesScreenNavigationProp = Props['navigation'];

export type { SchmoozedYouMatchesScreenNavigationProp, Props };
