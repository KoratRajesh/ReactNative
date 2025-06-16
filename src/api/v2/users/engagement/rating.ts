import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v2/users/engagement/rating';

const sendRatingReviewData = async ({
  reason,
  reasonMoreText,
  status,
  authToken,
}: {
  reason?: string;
  reasonMoreText?: string;
  status: string;
  authToken: string;
}) => {
  const response = await fetcher(`${PATH_PREFIX}/add`, {
    body: JSON.stringify({
      reason,
      reason_more_text: reasonMoreText,
      status,
    }),
    method: 'POST',
    headers: getHeaders({ authToken }),
  });
  return response;
};

export { sendRatingReviewData };
