import type { MediaMessage, TextMessage } from '@types';

export interface Props {
  isSentBySelf: boolean;
  senderName: string;
  message: TextMessage | MediaMessage;
}
