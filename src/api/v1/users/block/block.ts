import { fetcher, getHeaders } from '@api/utils';

import { BlockReportPayload, ReportMatchAPIResponse } from './types';
import { transformAvailableItemsData } from '@api/v1/products/utils';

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
  // Need to optimize
  if (!isReport && reportSubReason === 'Block Profile') {
    rawPayload = {
      is_report: isReport,
      report_reason: reportReason,
      report_sub_reason: reportSubReason,
      reported_from_flow: reportedFromFlow,
    };
  }
  if (reportedFromFlow === 'expired_match') {
    rawPayload = {
      reported_from_flow: reportedFromFlow,
    };
  }

  const { data } = await fetcher<ReportMatchAPIResponse>(
    `${PATH_PREFIX}/block/${userId}`,
    {
      body: JSON.stringify(rawPayload),
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );
  return data?.purchased_item_details
    ? transformAvailableItemsData(data.purchased_item_details)
    : null;
};

export { blockAndReportUser };
