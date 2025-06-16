import { fetcher } from '@api/utils';

const PATH_PREFIX = '/v1/rewards/swiggy';

const registerSwiggyRewardAction = async ({
  action,
  interventionType,
  interventionSubtype,
}: {
  action: string;
  interventionType: string;
  interventionSubtype: string;
}) => {
  const response = await fetcher(`${PATH_PREFIX}/register-action`, {
    method: 'POST',
    body: JSON.stringify({
      action,
      intervention_type: interventionType,
      intervention_subtype: interventionSubtype,
    }),
  });
  return response;
};
export { registerSwiggyRewardAction };
