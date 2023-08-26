import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v1/notification';

const sendNotificationReadReceipt = async ({
  authToken,
  campaignCode,
  instanceCode,
  openBy,
}: {
  authToken: string;
  campaignCode: string;
  instanceCode: string;
  openBy: string;
}) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/read-receipt`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
      body: JSON.stringify({
        campaign_code: campaignCode,
        instance_code: instanceCode,
        open_by: openBy,
      }),
    }
  );
  return success;
};

export { sendNotificationReadReceipt };
