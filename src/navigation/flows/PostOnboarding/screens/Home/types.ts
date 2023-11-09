import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

const HomeScreenRoutes = [
  'ChatList',
  'MemeSwipe',
  'SchmoozedYouMatches',
] as const;
type HomeScreenRoute = typeof HomeScreenRoutes[number];

type HomeScreenTabParamList = {
  ChatList: { tab?: 'Matches' | 'Friends' };
  MemeSwipe: undefined;
  SchmoozedYouMatches: undefined;
};

type Props = NativeStackScreenProps<PostOnboardingFlowStackParamList, 'Home'>;

type NavProps = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type SchmoozedYouMatchesScreenNavigationProp = NavProps['navigation'];
interface MatchSuggestionListenerProps {
  onSuggestionReceived: () => void;
}

export {
  HomeScreenRoute,
  HomeScreenRoutes,
  HomeScreenTabParamList,
  MatchSuggestionListenerProps,
  Props,
  SchmoozedYouMatchesScreenNavigationProp,
};
