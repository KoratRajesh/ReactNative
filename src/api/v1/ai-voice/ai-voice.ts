import { fetcher, getHeaders } from '@api/utils';
import {
  MatchMakerChatStartPayload,
  MatchMakerChatStartResponse,
  MatchMakerChatTurnPayload,
  MatchMakerChatTurnResponse,
} from './types';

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
  );
  return data;
};

export { startMatchMakerChat, sendMatchMakerTurn };
