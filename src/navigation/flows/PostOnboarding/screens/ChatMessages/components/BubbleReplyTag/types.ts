import type {
  MatchUserActionMessage,
  MediaMessage,
  POVReplyMessage,
  TextMessage,
} from '@types';

export interface Props {
  isSentBySelf: boolean;
  senderName: string;
  message:
    | TextMessage
    | MediaMessage
    | MatchUserActionMessage
    | POVReplyMessage;
  onPressReply: () => void;
  onPressPOVReply: () => void;
}
