import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'IntroGuide'
>;

export type IntroOptionType = 'swipe' | 'search' | 'matchmaker';
