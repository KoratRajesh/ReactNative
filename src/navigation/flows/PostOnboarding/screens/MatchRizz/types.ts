import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '../../types';

import { Compliment } from '@types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MatchRizz'
>;

export type ViewOffsets = {
  height: number;
  y: number;
};

export type ScrollToComponent =
  | 'povMemes'
  | 'photoDump'
  | 'prompts'
  | 'watchList'
  | 'artists';

export type BaseSectionProps = {
  name: string;
  index: number;
  onFocused: (name: unknown, component: string) => void;
  reactToMatch: (compliment: Compliment) => void;
};
