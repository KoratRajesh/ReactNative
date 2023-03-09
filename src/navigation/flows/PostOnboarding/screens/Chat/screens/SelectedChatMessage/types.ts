import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ChatScreenStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  ChatScreenStackParamList,
  'SelectedChatMessage'
>;
