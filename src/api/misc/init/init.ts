import { transformData } from './utils';
import { fetcher } from '../../utils';

import type { InitResponseRayload } from './types';

const PATH_PREFIX = '/app/init';

const getInitData = async () => {
  const { data } = await fetcher<InitResponseRayload>(PATH_PREFIX);
  return transformData(data);
};

export { getInitData };
