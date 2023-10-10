import { fetcher, getHeaders } from '../../utils';
import { AuthorizeSpotifyPayload, AuthorizeSpotifyResponse } from './types';

// /v1/third-party/spotify/user/oauth
const PATH_PREFIX = '/v1/third-party';
const authorizeSpotify = async ({
  authToken,
  redirectType,
  authCode,
  codeVerifier,
}: AuthorizeSpotifyPayload) => {
  const { success, data } = await fetcher<AuthorizeSpotifyResponse>(
    `${PATH_PREFIX}/spotify/user/oauth`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
      body: JSON.stringify({
        redirect_type: redirectType,
        auth_code: authCode,
        code_verifier: codeVerifier,
      }),
    }
  );
  return {
    success,
    data: {
      accessToken: data.access_token,
    },
  };
};

export { authorizeSpotify };
