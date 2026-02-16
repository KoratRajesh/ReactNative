import type { AskAQuestion, IceBreaker } from '../MessageMeta';

import type { Media } from '../Content';
import type { MessageBase } from './MessageBase';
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

interface PaywallMessage extends MessageBase {
  type: 'paywall';
}

interface MatchCompatibilityMessage extends MessageBase {
  type: 'matchCompatibility';
  meta: {
    matchCompatibilityCard: {
      pov: {
        type: string;
        postId: number;
        contentUrl: string;
        contentBlurhash: string;
        thumbnailUrl: string;
        prompt: string;
        cardType: 'compatible_tags' | 'common_insights' | 'schmooze_predicts';
        contentType: 'image' | 'video';
        cardDetails?: {
          compatibleTags?: {
            tags: string[];
            header: string;
          };
          commonInsights?: {
            prompt: string;
          };
          schmoozePredicts?: {
            prompt: string;
            promptHeader: string;
          };
        };
      }[];
      version: number;
      humorMatchPercentage: string;
      replyEnabled: boolean;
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

interface LastReadInfoMessage extends MessageBase {
  type: 'lastReadInfo';
  firstName: string;
  profilePicData: string;
  userId: number;
  messageId: string;
  senderId: number;
}

export type {
  AskAQuestionMessage,
  HumorMatchMessage,
  IceBreakerMessage,
  MemeDropMessage,
  MatchCompatibilityMessage,
  MatchUserActionMessage,
  BFFMessage,
  PaywallMessage,
  LastReadInfoMessage,
};
