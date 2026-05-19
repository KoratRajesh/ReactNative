import {
  MatchMakerChatEndPayload,
  MatchMakerChatStartPayload,
  MatchMakerChatStartResponse,
  MatchMakerChatTurnPayload,
  MatchMakerChatTurnResponse,
  MatchMakerPreferencesResponse,
  UpdateMatchMakerPreferencesPayload,
} from './types';
import { fetcher, getHeaders } from '@api/utils';

const AI_VOICE_BASE_URL = '/ai-voice/v1/text';

const startMatchMakerChat = async (payload: MatchMakerChatStartPayload) => {
  const { authToken, ...rest } = payload;
  const data = await fetcher<MatchMakerChatStartResponse>(
    `${AI_VOICE_BASE_URL}/start`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(rest),
    }
    // BASE_URL
  );
  return data;
};

const sendMatchMakerTurn = async (payload: MatchMakerChatTurnPayload) => {
  const { authToken, ...rest } = payload;
  const data = await fetcher<MatchMakerChatTurnResponse>(
    `${AI_VOICE_BASE_URL}/turn`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(rest),
    }
    // BASE_URL
  );
  return data;
};

const endMatchMakerChat = async (payload: MatchMakerChatEndPayload) => {
  const { authToken, ...rest } = payload;
  const data = await fetcher<{ success: boolean }>(
    `${AI_VOICE_BASE_URL}/end-session`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(rest),
    }
    // BASE_URL
  );
  return data;
};

const getMatchMakerPreferences = async (authToken: string) => {
  return fetcher<MatchMakerPreferencesResponse>(
    `/ai-voice/v1/bot/preferences`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    }
  );
};

const updateMatchMakerPreferences = async (
  payload: UpdateMatchMakerPreferencesPayload
) => {
  const { authToken, ...rest } = payload;
  return fetcher<{ success: boolean }>(`/ai-voice/v1/bot/preferences`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify(rest),
  });
};

export {
  startMatchMakerChat,
  sendMatchMakerTurn,
  endMatchMakerChat,
  getMatchMakerPreferences,
  updateMatchMakerPreferences,
};
