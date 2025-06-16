import { fetcher, getHeaders } from '../../utils';
import { FetchReferralCardPayload, FetchReferralCardResponse } from './types';
import { transformReferralCardData } from './utils';

const PATH_PREFIX = '/v1/referral';

export const fetchReferralCard = async ({
  authToken,
}: FetchReferralCardPayload) => {
  const { success, data } = await fetcher<FetchReferralCardResponse>(
    PATH_PREFIX + '/card/me',
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    }
  );
  return { success, data: transformReferralCardData(data) };
};
