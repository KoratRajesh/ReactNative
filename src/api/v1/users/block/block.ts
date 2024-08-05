import { fetcher, getHeaders } from '@api/utils';
import { BlockReportPayload } from './types';

const PATH_PREFIX = '/v2/users';

const blockAndReportUser = async ({
  authToken,
  isReport,
  reportedFromFlow,
  reportReason,
  reportReasonMoreText,
  reportSubReason,
  userId,
  meta,
}: BlockReportPayload) => {
  let rawPayload = {};

  if (isReport) {
    rawPayload = {
      is_report: isReport,
      report_reason: reportReason, // L1 Reason
      report_sub_reason: reportSubReason, // L2 Reason
      reported_from_flow: reportedFromFlow, // Flow
      report_reason_more_text: reportReasonMoreText, // Other Reason
      meta: meta
        ? {
            message_id: meta.messageId,
            message_text: meta.message_text,
          }
        : null,
    };
  }

  // To handle the case when user wants to block the other user in new flow
  // Need to optimize here
  if (!isReport && reportSubReason === 'Block Profile') {
    rawPayload = {
      is_report: isReport,
      reportReason: reportReason,
      reportSubReason: reportSubReason,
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
