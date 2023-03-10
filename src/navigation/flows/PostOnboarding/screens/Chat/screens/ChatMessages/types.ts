import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ChatScreenStackParamList } from '../../types';

type Props = NativeStackScreenProps<ChatScreenStackParamList, 'ChatMessages'>;

type NavigationProp = Props['navigation'];

interface KeyboardAdjustableFrameProps {
  children: ReactNode;
  style?: ViewStyle;
}

export type { KeyboardAdjustableFrameProps, NavigationProp, Props };
