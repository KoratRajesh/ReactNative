import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PostOnboardingFlowStackParamList } from '../../types';
import { PurchasableGroupTypes } from '@types';

const HomeScreenRoutes = [
  'MemeSwipe',
  'SchmoozedYou',
  'Meet',
  'AiSearch',
  'Shortcut',
  'ChatList',
] as const;
type HomeScreenRoute = typeof HomeScreenRoutes[number];

type HomeScreenTabParamList = {
  ChatList: { tab?: 'Matches' | 'Friends' };
  MemeSwipe: undefined;
  SchmoozedYou: undefined;
  AIBot: { screen?: string; params?: object } | undefined;
  AiSearch: { source?: string; sourceForEvent?: string; query?: string };
  Shortcut: { paymentSuccessGroupType?: PurchasableGroupTypes };
  Meet: {
    source?:
      | 'nav_bar'
      | 'sy_empty_state'
      | 'meme_card'
      | 'match_maker_widget'
      | 'notification'
      | 'match_maker_call'
      | 'widget_card';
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
