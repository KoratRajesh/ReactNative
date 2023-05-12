import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../../../types';
import type { HomeScreenTabParamList } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'SchmoozedYouMatches'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type SchmoozedYouMatchesScreenNavigationProp = Props['navigation'];

export type { SchmoozedYouMatchesScreenNavigationProp, Props };
