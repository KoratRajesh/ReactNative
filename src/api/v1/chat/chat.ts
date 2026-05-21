import { BasePayload } from '@api/misc/app/types';
import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v1/chat';
export interface ChatFeaturesPayload extends BasePayload {
  chatRoomId: string;
  otherUserId: number;
}
export interface ChatFeaturesResponse {
  view_once_photo_enabled: boolean;
  multiple_photos_enabled: boolean;
}

const sendSwiggyValentineRewardsMessage = async ({
  authToken,
}: BasePayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/send-swiggy-valentine-rewards-message`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );

  return success;
};

const getChatFeatures = async ({
  authToken,
  chatRoomId,
  otherUserId,
}: ChatFeaturesPayload) => {
  const response = await fetcher<{ data: ChatFeaturesResponse }>(
    `${PATH_PREFIX}/features`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        chatroom_id: chatRoomId,
        other_user_id: otherUserId,
      }),
    }
  );

  return response.data;
};

export { sendSwiggyValentineRewardsMessage, getChatFeatures };
