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

const exchangeInstagramToken = async ({
  accessToken,
  authToken,
}: {
  accessToken: string;
  authToken: string;
}) => {
  const { data } = await fetcher<{ data: { access_token: string } }>(
    `${PATH_PREFIX}/instagram/user/oauth/exchange-token`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
      body: JSON.stringify({
        short_live_access_token: accessToken,
      }),
    }
  );
  return {
    access_token: data.access_token,
  };
};

const getInstagramAccessToken = async ({ authToken }) => {
  const { data } = await fetcher<{ data: { access_token: string } }>(
    `${PATH_PREFIX}/instagram/user/access-token`,
    {
      headers: getHeaders({ authToken }),
      method: 'GET',
    }
  );

  return {
    access_token: data.access_token,
  };
};

const getInstagramSecret = async ({ authToken }) => {
  const { data } = await fetcher<{
    data: { value: string };
  }>(`${PATH_PREFIX}/instagram/rkZPjHXNsobMNgdq`, {
    headers: getHeaders({ authToken }),
  });
  console.log(data);
  return data.value;
};

const deauthorizeInstagram = async ({ authToken }) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/instagram/user/revoke-access`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
      body: JSON.stringify({}),
    }
  );
  return success;
};

const instagramOauthLogin = async ({ authToken, authCode }) => {
  const { data } = await fetcher<{ data: { access_token: string } }>(
    `${PATH_PREFIX}/instagram/user/oauth`,
    {
      method: 'POST',
      body: JSON.stringify({
        auth_code: authCode,
      }),
      headers: getHeaders({ authToken }),
    }
  );
  return data.access_token;
};

export {
  authorizeSpotify,
  exchangeInstagramToken,
  getInstagramAccessToken,
  getInstagramSecret,
  instagramOauthLogin,
  deauthorizeInstagram,
};
