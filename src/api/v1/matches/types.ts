import type { MatchReaction } from '@types';

interface BaseAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

interface BaseAPIResponse {
  success: boolean;
}

interface ReactToMatchAPIPayload extends BaseAPIPayload {
  matchId: number;
  note?: string;
  status: MatchReaction;
}

interface ReactToMatchAPIRawPayload {
  note_text?: string;
  status: boolean;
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
};
