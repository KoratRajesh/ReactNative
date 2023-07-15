import type { Media } from '../Content';
import type { MessageBase } from './MessageBase';
import type { AskAQuestion, IceBreaker } from '../MessageMeta';

interface AskAQuestionMessage extends MessageBase {
  content: AskAQuestion;
  senderId: number;
  type: 'askAQuestion';
}

interface HumorMatchMessage extends MessageBase {
  type: 'humorMatch';
}

interface IceBreakerMessage extends MessageBase {
  content: string;
  iceBreakerData: IceBreaker;
  senderId: number;
  type: 'iceBreaker';
}

interface MemeDropMessage extends MessageBase {
  content: Media[];
  type: 'memeDrop';
}

interface MatchCompatibilityMessage extends MessageBase {
  type: 'matchCompatibility';
}

export type {
  AskAQuestionMessage,
  HumorMatchMessage,
  IceBreakerMessage,
  MemeDropMessage,
  MatchCompatibilityMessage,
};
