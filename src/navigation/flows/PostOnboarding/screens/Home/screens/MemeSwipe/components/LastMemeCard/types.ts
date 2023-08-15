import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeScreenTabParamList } from '../../../../types';

export type Props = {
  variant: string;
  setComingSoonModalVisible?: React.Dispatch<React.SetStateAction<boolean>>;
};

export type Navigation = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Navigation['navigation'];
