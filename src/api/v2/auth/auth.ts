import {
  GetConnectedAccountsPayload,
  GetConnectedAccountsResponse,
} from '../../v1/auth/types';
import { fetcher, getHeaders } from '@api/utils';

import { DeleteAccountPayload } from './types';
import { transformConnectedAccount } from './utils';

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

const getConnectedAccounts = async ({
  encrypted_device_id,
  provider_meta,
  is_apple_login,
  apple_id_token,
}: GetConnectedAccountsPayload) => {
  const payload = {
    encrypted_device_id,
    provider_meta,
    is_apple_login,
  };

  if (apple_id_token) {
    payload['apple_id_token'] = apple_id_token;
  }
  const { data } = await fetcher<GetConnectedAccountsResponse>(
    `${endPoint}/connected-accounts`,
    {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    },
    'https://vhagar.schmooze.tech'
  );
  console.log('data', data);

  return {
    profiles: data.connected_profiles.map((profile) =>
      transformConnectedAccount(profile)
    ),
    oldUnderageAccountDetails: data.old_underage_account_details
      ? {
          isOldUnderageAccount:
            data.old_underage_account_details.is_old_underage_account ?? false,
          previousDataTs:
            data.old_underage_account_details.previous_dob_ts ?? '',
          oldUserId: data.old_underage_account_details.old_user_id ?? 0,
        }
      : {
          isOldUnderageAccount: false,
          previousDataTs: '',
          oldUserId: 0,
        },
  };
};

export { deleteAccount, getConnectedAccounts };
