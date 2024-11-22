import { fetcher, getHeaders } from '../../utils';
import { SendCSMessageAPIRawPayload } from '../chat/customer-support/types';
import {
  getRawContentType,
  parseContent,
} from '../chat/customer-support/utils';
import * as Types from './types';
import { transformSupportFaqs } from './utils';
const BASE_URL = '/v1/customer-support';

export const getCustomerSupportFaq = async (
  payload: Types.CustomerSupportFaqPayload
) => {
  const { data } = await fetcher<Types.CustomerSupportFaqResponse>(
    `${BASE_URL}/faqs`,
    {
      headers: getHeaders({ authToken: payload.authToken }),
    }
  );

  return transformSupportFaqs(data);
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

  return transformSupportFaqs(data);
};

export const createCSTicket = async ({
  authToken,
  tagId,
  messageDetails,
}: Types.CreateCSTicketPayload) => {
  const rawPayload: {
    message_details?: Omit<SendCSMessageAPIRawPayload, 'chatroom_id'>;
    tag_id: number;
  } = {
    tag_id: tagId,
  };
  if (messageDetails) {
    const contentType = getRawContentType(messageDetails.message.type);
    const message_details = {
      content: parseContent(messageDetails.message),
      content_type: contentType,
      message_id: messageDetails.message.messageId,
      type: contentType,
      source_meta: { sent_from: messageDetails.sentFrom },
    };
    rawPayload.message_details = message_details;
  }

  console.log('rawPayload', rawPayload);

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
