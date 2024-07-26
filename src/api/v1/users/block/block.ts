import { fetcher, getHeaders } from '@api/utils';
import { BlockReportPayload } from './types';

const PATH_PREFIX = '/v2/users';

const blockAndReportUser = async ({
  userId,
  isReport,
  reportReason,
  reportedFromFlow,
  authToken,
  reportSubReason,
}: BlockReportPayload) => {
  let rawPayload = {};

  if (isReport) {
    rawPayload = {
      is_report: isReport,
      report_reason: reportReason,
      report_sub_reason: reportSubReason,
      reported_from_flow: reportedFromFlow,
    };
  }

  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/block/${userId}`,
    {
      body: JSON.stringify(rawPayload),
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );
  return { success };
};

export { blockAndReportUser };
