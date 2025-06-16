import { fetcher, getHeaders } from '../../utils';

const PATH = '/v2/users/search-university';

type GetUniversityListAPI = (params: {
  abortSignal?: AbortSignal;
  authToken: string;
  searchTerm: string;
}) => Promise<{ universityList: string[] }>;

const getUniversityList: GetUniversityListAPI = async ({
  abortSignal,
  authToken,
  searchTerm,
}) => {
  const params = new URLSearchParams({ query: searchTerm });

  const { data } = await fetcher<{ data: Array<[string, number]> }>(
    `${PATH}?${params.toString()}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  const universityList = data.map(([universityName]) => {
    return universityName;
  });

  return { universityList };
};

export { getUniversityList };
