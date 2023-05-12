import type { MatchReaction } from '@types';

interface ReactToMatchAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  matchId: number;
  note?: string;
  status: MatchReaction;
}

interface ReactToMatchAPIRawPayload {
  note_text?: string;
  status: boolean;
}

interface ReactToMatchAPIResponse {
  success: boolean;
}

export type {
  ReactToMatchAPIPayload,
  ReactToMatchAPIRawPayload,
  ReactToMatchAPIResponse,
};
