import { fetcher, getHeaders } from '@api/utils';
import { BlockReportPayload } from './types';

const PATH_PREFIX = '/v1/users';

const blockAndReportUser = async ({
  userId,
  isReport,
  reportReason,
  reportedFromFlow,
  authToken,
  abortSignal,
}: BlockReportPayload) => {
  let rawPayload = {};

  if (isReport) {
    rawPayload = {
      is_report: isReport,
      report_reason: reportReason,
      reported_from_flow: reportedFromFlow,
    };
  }

  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/block/${userId}`,
    {
      body: JSON.stringify(rawPayload),
      headers: getHeaders({ authToken }),
      method: 'POST',
      signal: abortSignal,
    }
  );
  return { success };
};

export { blockAndReportUser };
