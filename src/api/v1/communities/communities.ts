import { fetcher, getHeaders } from '@api/utils';
import {
  getRawContentType,
  getRawMetaType,
  parseContent,
  parseMeta,
} from '../chat/send/utils';

import { UserSentMessage } from '@types';

const BASE_URL = '/v1/communities';

const getAvailableCommunities = async ({ authToken }) => {
  const response = await fetcher<{ data: { community_identifier: string }[] }>(
    `${BASE_URL}/available`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return response;
};

const joinCommunity = async ({ authToken, communityIdentifier }) => {
  const response = await fetcher(`${BASE_URL}/join`, {
    headers: getHeaders({ authToken }),
    body: JSON.stringify({
      community_identifier: communityIdentifier,
    }),
    method: 'POST',
  });
  return response;
};

type SendMessageAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  chatRoomId: string;
  message: UserSentMessage;
  isRetry?: boolean;
  conversationId?: string;
  botType?: string;
};

const sendMessageToCommunity = async ({
  authToken,
  chatRoomId,
  message,
  isRetry,
}: SendMessageAPIPayload) => {
  const contentType =
    message.type === 'povReply'
      ? typeof message.content === 'string'
        ? 'text'
        : 'media'
      : getRawContentType(message.type);
  const metaType = getRawMetaType(message.type);

  const payload = {
    chatroom_id: chatRoomId,
    content: parseContent(message),
    content_type: contentType,
    message_id: message.messageId,
    meta: parseMeta(message),
    meta_type: metaType,
    type: metaType ?? contentType,
    sender_meta: message.senderMeta
      ? {
          handle: message.senderMeta.handle,
          profile_photo: message.senderMeta.profilePhoto,
        }
      : null,
  };
  if (isRetry) {
    payload['created_at'] = message.createdAt;
    payload['updated_at'] = Date.now();
  }
  const response = await fetcher<{ data: { success: boolean } }>(
    `${BASE_URL}/chat/send`,
    {
      body: JSON.stringify(payload),
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return response;
};

export { joinCommunity, getAvailableCommunities, sendMessageToCommunity };
