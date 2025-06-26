import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v2/users/behaviour-score';

const getBehaviourScore = async () => {
  const response = await fetcher(`${PATH_PREFIX}`, {
    headers: getHeaders(),
  });
  return response;
};

export { getBehaviourScore };
