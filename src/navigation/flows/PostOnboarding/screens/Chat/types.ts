import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'Chat'
>;

export interface KeyboardAdjustableFrameProps {
  children: ReactNode;
  style?: ViewStyle;
}
