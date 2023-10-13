import { fetcher, getHeaders } from '../../utils';

const PATH_PREFIX = '/v2/users/spotify';

type GetSpotifyTokenAPI = (params: {
  abortSignal?: AbortSignal;
  authToken: string;
}) => Promise<{ spotifyToken: string }>;

const getSpotifyToken: GetSpotifyTokenAPI = async ({
  abortSignal,
  authToken,
}) => {
  const { data } = await fetcher<{ data: { token: string } }>(
    `${PATH_PREFIX}/generate-token`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  return { spotifyToken: data.token };
};

export { getSpotifyToken, GetSpotifyTokenAPI };
