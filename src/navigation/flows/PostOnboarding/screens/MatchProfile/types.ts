import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MatchProfile'
>;

export type RematchViewProps = {
  onPressRematch: () => void;
  onPressDismissChatroom: () => void;
  isLoading: boolean;
  totalTime: number;
  availableRematch: number;
  name: string;
};
