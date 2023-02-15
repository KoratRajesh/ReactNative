import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PostOnboardingFlowStackParamList } from '../../../../types';
import { HomeScreenTabParamList } from '../../types';

export type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'ChatList'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
