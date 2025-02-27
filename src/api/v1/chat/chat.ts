import { BasePayload } from '@api/misc/app/types';
import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v1/chat';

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

export { sendSwiggyValentineRewardsMessage };
