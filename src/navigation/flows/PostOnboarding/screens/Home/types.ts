import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

const HomeScreenRoutes = [
  'ChatList',
  'MemeSwipe',
  'SchmoozedYouMatches',
] as const;
type HomeScreenRoute = typeof HomeScreenRoutes[number];

type HomeScreenTabParamList = {
  ChatList: undefined;
  MemeSwipe: undefined;
  SchmoozedYouMatches: undefined;
};

type Props = NativeStackScreenProps<PostOnboardingFlowStackParamList, 'Home'>;
interface MatchSuggestionListenerProps {
  onSuggestionReceived: () => void;
}

export {
  HomeScreenRoute,
  HomeScreenRoutes,
  HomeScreenTabParamList,
  MatchSuggestionListenerProps,
  Props,
};
