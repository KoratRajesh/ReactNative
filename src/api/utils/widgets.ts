import { fetcher } from '.';

export enum EVENT_NAME {
  PROFILE_RECOMMENDATION_DROPOFF = 'PROFILE_RECOMMENDATION_DROPOFF',
  COMPLIMENT_TYPED_DROPOFF = 'COMPLIMENT_TYPED_DROPOFF',
}
export const sendEvent = async ({
  eventName,
  otherUserId = null,
}: {
  eventName: EVENT_NAME;
  otherUserId?: number | null;
}) => {
  const { success } = await fetcher<{ success: boolean }>(`/v1/widget/events`, {
    body: JSON.stringify({ event_name: eventName, other_user_id: otherUserId }),
    method: 'POST',
  });
  return success;
};
