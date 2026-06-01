import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'SchmoozeIntroGuide'
>;

export type IntroOptionType = 'swipe' | 'search' | 'matchmaker';
