import type { Compliment, ComplimentRaw, MatchReaction } from '@types';

interface BaseAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

interface BaseAPIResponse {
  success: boolean;
}

interface ReactToMatchData {
  status: MatchReaction;
  userActions?: {
    compliments?: Compliment[];
    isSuperliked?: boolean;
  };
}

interface ReactToMatchAPIPayload extends BaseAPIPayload, ReactToMatchData {
  matchId: number;
}

interface ReactToMatchAPIRawPayload {
  status: boolean;
  user_actions: {
    compliments?: ComplimentRaw[];
    is_superliked?: boolean;
  };
}

type ReactToMatchAPIResponse = BaseAPIResponse;

type GetMatchEquationAPIPayload = BaseAPIPayload;

interface GetMatchEquationAPIResponse extends BaseAPIResponse {
  data: { match_equation: number[] };
}

export type {
  GetMatchEquationAPIPayload,
  GetMatchEquationAPIResponse,
  ReactToMatchAPIPayload,
  ReactToMatchAPIRawPayload,
  ReactToMatchAPIResponse,
  ReactToMatchData,
};
