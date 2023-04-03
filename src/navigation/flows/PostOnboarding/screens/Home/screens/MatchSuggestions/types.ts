import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../../../types';
import type { HomeScreenTabParamList } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MatchSuggestions'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type MatchSuggestionScreenNavigationProp = Props['navigation'];

export type { MatchSuggestionScreenNavigationProp, Props };
