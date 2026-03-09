import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    PostOnboardingFlowStackParamList,
    'ProfileVoiceInputIntro'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];
