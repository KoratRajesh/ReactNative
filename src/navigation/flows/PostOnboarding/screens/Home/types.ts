import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PostOnboardingFlowStackParamList } from '../../types';
import { PurchasableGroupTypes } from '@types';

const HomeScreenRoutes = [
  'ChatList',
  'MemeSwipe',
  'SchmoozedYou',
  'AIBot',
  'Insights',
  'Shortcut',
] as const;
type HomeScreenRoute = typeof HomeScreenRoutes[number];

type HomeScreenTabParamList = {
  ChatList: { tab?: 'Matches' | 'Friends'; showTabBar?: boolean };
  MemeSwipe: { showTabBar?: boolean };
  SchmoozedYou: { showTabBar?: boolean };
  AIBot: {
    showTabBar?: boolean;
    screen?: string;
    params?: Record<string, unknown>;
  };
  Insights: { showTabBar?: boolean };
  Shortcut: {
    paymentSuccessGroupType?: PurchasableGroupTypes;
    showTabBar?: boolean;
  };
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
