import { fetcher, getHeaders } from '../../utils';
const PATH_PREFIX = '/v1/users/op-status';
type OPStatusData = {
  is_launched: boolean;
};

const getOPStatus = async ({
  abortSignal,
  authToken,
}): Promise<OPStatusData> => {
  const { data } = await fetcher<{ data: OPStatusData }>(`${PATH_PREFIX}`, {
    headers: getHeaders({ authToken }),
    signal: abortSignal,
  });

  return data;
};
export { getOPStatus };
