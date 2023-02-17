import { MediaMessageRaw, TextMessageRaw } from '../Message';

interface ReplyRaw {
  original_message: MediaMessageRaw<'message'> | TextMessageRaw<'message'>;
  parent_message_id: number;
}

export type { ReplyRaw };
