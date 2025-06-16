import { fetcher, getHeaders } from '@api/utils';

const activateReadReceipt = async ({ chatroomId, authToken }) => {
  const PATH_PREFIX = `/v1/chat/read-receipt`;
  const response = await fetcher<ActivateReadReceiptRawResponse>(
    `${PATH_PREFIX}/activate/${chatroomId}`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );
  return response;
};

type ActivateReadReceiptRawResponse = {
  data: {
    updated_purchase_details: {
      items_available: {
        read_receipt: number;
      };
    };
  };
};

export { activateReadReceipt, ActivateReadReceiptRawResponse };
