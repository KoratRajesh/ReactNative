import type { ReplyTextMessage, TextMessage } from '@types';

type TextMessageArgs = Pick<TextMessage, 'content' | 'senderId' | 'type'>;
type ReplyTextMessageArgs = Pick<
  ReplyTextMessage,
  'content' | 'reply' | 'senderId' | 'type'
>;
type Args = ReplyTextMessageArgs | TextMessageArgs;

export type { Args, ReplyTextMessageArgs, TextMessageArgs };
