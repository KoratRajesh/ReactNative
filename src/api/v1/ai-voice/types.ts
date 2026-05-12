import { BasePayload } from '@api/misc/app/types';

interface MatchMakerChatStartPayload extends BasePayload {
  interview_type: 'about_me' | 'ideal_match';
  meeting_from_flow: 'onboarding' | 'matchmaker_tab';
}

interface MatchMakerChatTurnPayload extends BasePayload {
  session_id: string;
  text: string;
}

interface MatchMakerChatEndPayload extends BasePayload {
  session_id: string;
}

type MatchMakerChatStartResponse = { session_id: string; bot_text: string };

type MatchMakerChatTurnResponse = {
  bot_text: string;
  is_done: boolean;
  stage: string;
  exchange_count: number;
};

interface UpdateMatchMakerPreferencesPayload extends BasePayload {
  language: string;
}

type MatchMakerPreferencesResponse = {
  language: string;
};

export {
  MatchMakerChatStartPayload,
  MatchMakerChatTurnPayload,
  MatchMakerChatEndPayload,
  MatchMakerChatStartResponse,
  MatchMakerChatTurnResponse,
  UpdateMatchMakerPreferencesPayload,
  MatchMakerPreferencesResponse,
};
