import type { Media } from '../Content';
import type { MessageBase } from './MessageBase';
import type { AskAQuestion, IceBreaker } from '../MessageMeta';
import { Compliment } from '@types';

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
  meta: {
    matchCompatibilityCard: {
      pov: {
        type: string;
        prompt: string;
        contentUrl: string;
        postId: number;
      }[];
      humorMatchPercentage: string;
    };
  };
}

interface BFFMessage extends MessageBase {
  type: 'bffMatch';
  meta: {
    bffMatchCard: {
      text: string;
    };
  };
}
interface MatchUserActionMessage extends MessageBase {
  type: 'matchUserAction';
  meta: {
    matchUserActions: {
      compliments: Compliment[];
      isSuperliked: boolean;
    };
  };
}

export type {
  AskAQuestionMessage,
  HumorMatchMessage,
  IceBreakerMessage,
  MemeDropMessage,
  MatchCompatibilityMessage,
  MatchUserActionMessage,
  BFFMessage,
};
