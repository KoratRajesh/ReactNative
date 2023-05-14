import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { InternalChatMessagesScreenStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  InternalChatMessagesScreenStackParamList,
  'SelectedChatMessage'
>;
