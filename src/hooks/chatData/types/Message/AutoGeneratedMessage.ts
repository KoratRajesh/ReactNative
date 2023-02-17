import type { MediaRaw } from '../Content';
import type { MessageBaseRaw } from './MessageBase';
import type { AskAQuestionRaw, IceBreakerRaw } from '../MessageMeta';

interface AskAQuestionMessageRaw extends MessageBaseRaw {
  type: 'ask_a_question';

  /** @description Contains information about the "Ask a Question" chat prompt. */
  meta: { ask_a_question: AskAQuestionRaw };
}

interface IceBreakerMessageRaw extends MessageBaseRaw {
  type: 'icebreaker';

  /** @description Contains information about the "Icebreaker" chat prompt. */
  meta: { icebreaker: IceBreakerRaw };
}

interface MemeDropMessageRaw extends MessageBaseRaw {
  type: 'meme_drop';

  /** @description Contains information about the "Icebreaker" chat prompt. */
  meta: { meme_drop: MediaRaw[] };
}

export type {
  AskAQuestionMessageRaw,
  IceBreakerMessageRaw,
  MemeDropMessageRaw,
};
