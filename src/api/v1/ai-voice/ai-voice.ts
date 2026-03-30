import { fetcher, getHeaders } from '@api/utils';
import {
  MatchMakerChatEndPayload,
  MatchMakerChatStartPayload,
  MatchMakerChatStartResponse,
  MatchMakerChatTurnPayload,
  MatchMakerChatTurnResponse,
} from './types';

const AI_VOICE_BASE_URL = '/ai-voice/v1/text';
// const BASE_URL = 'https://vhagar.schmooze.tech';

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

export { startMatchMakerChat, sendMatchMakerTurn, endMatchMakerChat };
