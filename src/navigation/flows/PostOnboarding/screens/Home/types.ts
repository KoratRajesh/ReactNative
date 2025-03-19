import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

const HomeScreenRoutes = [
  'MemeSwipe',
  'SchmoozedYou',
  'AIBot',
  'ChatList',
  'Profile',
] as const;
type HomeScreenRoute = typeof HomeScreenRoutes[number];

type HomeScreenTabParamList = {
  MemeSwipe: undefined;
  SchmoozedYou: undefined;
  AIBot: undefined;
  ChatList: { tab?: 'Matches' | 'Friends' };
  Profile: undefined;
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
