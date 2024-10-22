import {
  CommunityChatReportPayload,
  FetchIosNotificationPreferencesPayload,
  FetchIosNotificationPreferencesResponse,
  UpdateIosNotificationPreferencesPayload,
} from './types';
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
  chatroomIdentifier: string;
};

const sendMessageToCommunity = async ({
  authToken,
  chatRoomId,
  message,
  chatroomIdentifier,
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
    community_identifier: chatroomIdentifier,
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

const sendReactionForCommunityMessage = async ({
  chatroomId,
  messageId,
  reaction,
  reactionId,
  chatroomIdentifier,
  senderMeta,
  authToken,
}) => {
  const response = await fetcher<{ data: { success: boolean } }>(
    `${BASE_URL}/reaction/send`,
    {
      body: JSON.stringify({
        chatroom_id: chatroomId,
        message_id: messageId,
        community_identifier: chatroomIdentifier,
        reaction,
        reaction_id: reactionId,
        sender_meta: {
          handle: senderMeta.handleName,
          profile_photo: senderMeta.profilePhotoUrl,
        },
      }),
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return response.data;
};

const deleteReactionForCommunityMessage = async ({
  chatroomId,
  messageId,
  reactionId,
  authToken,
}) => {
  const response = await fetcher<{ data: { success: boolean } }>(
    `${BASE_URL}/reaction/delete`,
    {
      body: JSON.stringify({
        chatroom_id: chatroomId,
        message_id: messageId,
        reaction_id: reactionId,
      }),
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return response.data;
};

const updateReactionForCommunityMessage = async ({
  chatroomId,
  messageId,
  reaction,
  reactionId,
  chatroomIdentifier,
  authToken,
  senderMeta,
}: {
  chatroomId: string;
  messageId: string;
  reaction: string;
  reactionId: string;
  chatroomIdentifier: string;
  authToken: string;
  senderMeta: {
    handleName: string;
    profilePhotoUrl: string;
  };
}) => {
  const response = await fetcher<{ data: { success: boolean } }>(
    `${BASE_URL}/reaction/update`,
    {
      body: JSON.stringify({
        chatroom_id: chatroomId,
        message_id: messageId,
        reaction,
        reaction_id: reactionId,
        community_identifier: chatroomIdentifier,
        sender_meta: {
          handle: senderMeta.handleName,
          profile_photo: senderMeta.profilePhotoUrl,
        },
      }),
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return response.data;
};

const reportCommunityChat = async ({
  authToken,
  payload,
}: CommunityChatReportPayload) => {
  const response = await fetcher<{ success: boolean }>(
    `${BASE_URL}/chat/report`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return response;
};

const updateIOSNotificationPreferences = async ({
  authToken,
  payload,
}: UpdateIosNotificationPreferencesPayload) => {
  const response = await fetcher<{ success: boolean }>(
    `${BASE_URL}/notification/preferences/ios`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return response;
};

const getIOSNotificationPreferences = async ({
  authToken,
}: FetchIosNotificationPreferencesPayload) => {
  const response = await fetcher<FetchIosNotificationPreferencesResponse>(
    `${BASE_URL}/notification/preferences/ios`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return {
    newMessages: response.data.preferences.new_messages,
    repliesOnMessage: response.data.preferences.replies_on_message,
    reactionsOnMessage: response.data.preferences.reactions_on_message,
  };
};

const deleteCommunityMessage = async ({
  chatroomId,
  messageId,

  authToken,
}: {
  chatroomId: string;
  messageId: string;

  authToken: string;
}) => {
  const response = await fetcher<{ data: { success: boolean } }>(
    `${BASE_URL}/chat/delete`,
    {
      body: JSON.stringify({
        chatroom_id: chatroomId,
        message_id: messageId,
      }),
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return response;
};

type ShareMemeToCommunityPayload = {
  postId: number;
  communities: {
    community_identifier: string;
    chatroom_id: string;
  }[];
  senderMeta: {
    handleName: string;
    profilePhotoUrl: string;
  };
  authToken: string;
};

const shareMemeToCommunity = async ({
  communities,
  postId,
  authToken,
  senderMeta,
}: ShareMemeToCommunityPayload) => {
  const response = await fetcher<{ data: { success: boolean } }>(
    `${BASE_URL}/chat/share/post/${postId}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        communities,
        sender_meta: {
          handle: senderMeta.handleName,
          profile_photo: senderMeta.profilePhotoUrl,
        },
      }),
    }
  );
  return response;
};

export {
  deleteReactionForCommunityMessage,
  getAvailableCommunities,
  getIOSNotificationPreferences,
  joinCommunity,
  reportCommunityChat,
  sendMessageToCommunity,
  sendReactionForCommunityMessage,
  updateIOSNotificationPreferences,
  updateReactionForCommunityMessage,
  deleteCommunityMessage,
  shareMemeToCommunity,
};
