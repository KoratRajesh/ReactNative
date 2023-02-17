import type { MessageBaseRaw } from './MessageBase';
import type { MediaMessageContentRaw, TextMessageContentRaw } from '../Content';
import type { ReactionRaw, ReplyRaw } from '../MessageMeta';

interface UserSentMessageBaseRaw<T extends 'message' | 'repliedMessage'>
  extends MessageBaseRaw {
  /**
   * @description
   * Contains data about the original replied-to message and reactions on this message.
   */
  meta: {
    reactions: ReactionRaw[];
    reply: T extends 'repliedMessage' ? ReplyRaw : EmptyObject;
  };
}

interface MediaMessageRaw<T extends 'message' | 'repliedMessage'>
  extends UserSentMessageBaseRaw<T> {
  content: MediaMessageContentRaw;
  type: 'media';
}

interface TextMessageRaw<T extends 'message' | 'repliedMessage'>
  extends UserSentMessageBaseRaw<T> {
  content: TextMessageContentRaw;
  type: T extends 'message' ? 'text' : 'reply';
}

export type { MediaMessageRaw, TextMessageRaw };
