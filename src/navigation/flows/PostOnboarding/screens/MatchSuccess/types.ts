import type { ReactNode } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MatchSuccess'
>;
export type MatchSuccessNavigationProp = Props['navigation'];

export interface KeyboardAdjustableFrameProps {
  children: ReactNode;
}

export interface WrappedTextInputBoxProps {
  chatRoomId: string;
  matchName: string;
  onSendSuccess: () => void;
}
