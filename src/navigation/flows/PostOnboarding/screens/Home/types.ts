import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

const HomeScreenRoutes = [
  'ChatList',
  'MemeSwipe',
  'SchmoozedYou',
  'AIBot',
  'UserProfile',
] as const;
type HomeScreenRoute = typeof HomeScreenRoutes[number];

type HomeScreenTabParamList = {
  ChatList: { tab?: 'Matches' | 'Friends' };
  MemeSwipe: undefined;
  SchmoozedYou: undefined;
  AIBot: undefined;
  UserProfile: undefined;
};

type Props = NativeStackScreenProps<PostOnboardingFlowStackParamList, 'Home'>;

type NavProps = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type SchmoozedYouMatchesScreenNavigationProp = NavProps['navigation'];
export {
  HomeScreenRoute,
  HomeScreenRoutes,
  HomeScreenTabParamList,
  Props,
  SchmoozedYouMatchesScreenNavigationProp,
};
