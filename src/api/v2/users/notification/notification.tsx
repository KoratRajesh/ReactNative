import { BasePayload } from '@api/misc/app/types';
import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v2/users';

const sendNotifyOnLimitsRenewal = async ({ authToken }: BasePayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/notify-on-limits-renewal`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );

  return success;
};
export { sendNotifyOnLimitsRenewal };
