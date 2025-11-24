import type {
  MatchUserActionMessage,
  MediaMessage,
  POVReplyMessage,
  ProfileSectionReplyMessage,
  TextMessage,
} from '@types';

export interface Props {
  isSentBySelf: boolean;
  senderName: string;
  message:
    | TextMessage
    | MediaMessage
    | MatchUserActionMessage
    | POVReplyMessage
    | ProfileSectionReplyMessage;
  parentMessageType: string;
  onPressReply: () => void;
  onPressPOVReply: () => void;
}
