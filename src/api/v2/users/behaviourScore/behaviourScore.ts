// import { fetcher, getHeaders } from '@api/utils';
// import {
//   BehaviorScoreRawResponse,
//   BehaviorScoreData,
//   convertBehaviorScoreResponse,
// } from './types';

// const PATH_PREFIX = '/v2/users/behaviour-score-new';

// const getBehaviourScore = async (): Promise<BehaviorScoreData> => {
//   const response = await fetcher<BehaviorScoreRawResponse>(`${PATH_PREFIX}`, {
//     headers: getHeaders(),
//   });
//   return convertBehaviorScoreResponse(response)?.data;
// };

// export { getBehaviourScore };
