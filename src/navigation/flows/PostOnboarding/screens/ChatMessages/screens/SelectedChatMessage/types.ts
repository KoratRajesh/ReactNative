import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ChatMessagesScreenStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  ChatMessagesScreenStackParamList,
  'SelectedChatMessage'
>;
