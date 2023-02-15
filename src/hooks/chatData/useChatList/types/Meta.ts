import { ChatMessageRaw } from './ChatMessage';
import { IceBreakerRaw } from './IceBreaker';
import { MediaRaw } from './Media';

interface AskAQuestionRaw {
  /** @description Value of the answer to the given question. */
  a: Array<{
    /** @description ID of the user who sent the message. */
    sender: number;

    /** @description ID of the user who sent the message. */
    text: string;

    /** @description Epoch timestamp at which the answer was sent. */
    ts: number;
  }>;

  /** @description Value of the question */
  q: string;
}

interface ReactionRaw {
  reacted_at: number;
  reaction: '+1';
  reaction_id: number;
  sender: number;
}

interface ReplyRaw {
  original_message: ChatMessageRaw<'message'>;
  parent_message_id: number;
}

export interface MetaRaw<T extends 'message' | 'repliedMessage'> {
  ask_a_question?: AskAQuestionRaw;
  icebreaker: IceBreakerRaw;
  reactions: ReactionRaw[];
  reply: T extends 'repliedMessage' ? EmptyObject : ReplyRaw;

  /**
   * @description
   * Occasional content dropped by Schmooze to engage users in the chatroom. Majorly used
   * as a means to revive almost dead chatrooms.
   */
  meme_drop?: MediaRaw[];
}
