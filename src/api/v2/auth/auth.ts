import { fetcher, getHeaders } from '@api/utils';
import { DeleteAccountPayload } from './types';

const endPoint = '/v2/auth';

const deleteAccount = async ({
  event,
  reason,
  reasonMoreText,
  authToken,
}: DeleteAccountPayload) => {
  const payload = {
    event,
    reason,
    reason_more_text: reasonMoreText,
  };
  const response = await fetcher<{ success: boolean }>(`${endPoint}/delete`, {
    body: JSON.stringify(payload),
    method: 'POST',
    headers: getHeaders({ authToken }),
  });
  return response;
};

export { deleteAccount };
