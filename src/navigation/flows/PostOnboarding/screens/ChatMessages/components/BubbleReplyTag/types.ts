import type { MatchUserActionMessage, MediaMessage, TextMessage } from '@types';

export interface Props {
  isSentBySelf: boolean;
  senderName: string;
  message: TextMessage | MediaMessage | MatchUserActionMessage;
  onPressReply: () => void;
}
