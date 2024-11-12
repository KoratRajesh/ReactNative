import { fetcher, getHeaders } from '../../utils';
import { SendCSMessageAPIRawPayload } from '../chat/customer-support/types';
import {
  getRawContentType,
  parseContent,
} from '../chat/customer-support/utils';
import * as Types from './types';

const BASE_URL = '/v1/customer-support';

export const getCustomerSupportFaq = async (
  payload: Types.CustomerSupportFaqPayload
) => {
  const response = await fetcher<Types.CustomerSupportFaqResponse>(
    `${BASE_URL}/faqs`,
    {
      headers: getHeaders({ authToken: payload.authToken }),
    }
  );

  return response;
};

export const searchCustomerSupportFaq = async (
  payload: Types.SearchCustomerSupportFaqPayload
) => {
  const { data } = await fetcher<Types.SearchCustomerSupportFaqResponse>(
    `${BASE_URL}/faqs/search?query=${payload.query}`,
    {
      headers: getHeaders({ authToken: payload.authToken }),
    }
  );

  return data;
};

export const createCSTicket = async ({
  authToken,
  payload,
}: Types.CreateCSTicketPayload) => {
  const contentType = getRawContentType(payload.message.type);
  const rawPayload: {
    message_details: SendCSMessageAPIRawPayload;
    l1_tag: string;
  } = {
    message_details: {
      chatroom_id: payload.chatRoomId,
      content: parseContent(payload.message),
      content_type: contentType,
      message_id: payload.message.messageId,
      type: contentType,
      source_meta: { sent_from: payload.sentFrom },
    },
    l1_tag: payload.l1Tag,
  };

  await fetcher<Types.CreateCSTicketResponse>(
    `${BASE_URL}/ticket/create`,
    {
      body: JSON.stringify(rawPayload),
      method: 'POST',
      headers: getHeaders({ authToken: authToken }),
    },
    'https://vhagar.schmooze.tech'
  );
};
