import { ChatMessageContentRaw } from './ChatMessageContent';
import { MetaRaw } from './Meta';

export interface ChatMessageRaw<T extends 'message' | 'repliedMessage'> {
  content: ChatMessageContentRaw;

  /** @description Epoch timestamp at which the message was sent by the user. */
  created_at: number;

  /** @description Flag denoting that the message was deleted. */
  is_deleted: boolean;

  /**
   * @description UUID for the message.
   *
   * @remarks Created by backend.
   */
  message_id: number;

  /**
   * @description
   * Information about the message such as replied-to message, reactions, icebreaker, etc.
   */
  meta: MetaRaw<T>;

  /**
   * @description User ID of the sender.
   *
   * @remarks
   * This can be 0 if the message is sent by Schmooze (in case of auto-drops OR humor
   * match card).
   */
  sender: number;

  /**
   * @description
   * Type of message. It can be classified in two categories: **content** and **meta**.
   * - **Content**: Text and media message being sent by the user.
   * - **Meta**: Replies and remaining types of message.
   */
  type:
    | 'ask_a_question'
    | 'icebreaker'
    | 'media'
    | 'meme_drop'
    | 'reply'
    | 'text';

  /** @description Epoch timestamp at which the message was updated by the user. */
  updated_at: number;
}
