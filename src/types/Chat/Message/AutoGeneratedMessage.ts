import type { Media } from '../Content';
import type { MessageBase } from './MessageBase';
import type { AskAQuestion, IceBreaker } from '../MessageMeta';

interface AskAQuestionMessage extends MessageBase {
  content: AskAQuestion;
  type: 'askAQuestion';
}

interface IceBreakerMessage extends MessageBase {
  content: IceBreaker;
  type: 'iceBreaker';
}

interface MemeDropMessage extends MessageBase {
  content: Media[];
  type: 'memeDrop';
}

export type { AskAQuestionMessage, IceBreakerMessage, MemeDropMessage };
