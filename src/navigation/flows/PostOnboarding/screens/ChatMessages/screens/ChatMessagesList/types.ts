import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ChatMessagesScreenStackParamList } from '../../types';
import type { PostOnboardingFlowStackParamList } from '../../../../types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<ChatMessagesScreenStackParamList, 'ChatMessagesList'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type NavigationProp = Props['navigation'];

interface KeyboardAdjustableFrameProps {
  children: ReactNode;
  style?: ViewStyle;
}

export type { KeyboardAdjustableFrameProps, NavigationProp, Props };
