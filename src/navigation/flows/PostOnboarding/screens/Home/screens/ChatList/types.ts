import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../../../types';
import type { HomeScreenTabParamList } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'ChatList'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type ChatListScreenNavigationProp = Props['navigation'];

export type { ChatListScreenNavigationProp, Props };
