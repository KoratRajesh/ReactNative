import { AIBotFlowStackParamList } from '../../types';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { HomeScreenTabParamList } from '../../../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  CompositeScreenProps<
    NativeStackScreenProps<AIBotFlowStackParamList>,
    BottomTabScreenProps<HomeScreenTabParamList, 'AIBot'>
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
