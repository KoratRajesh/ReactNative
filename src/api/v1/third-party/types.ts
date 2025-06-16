export type AuthorizeSpotifyPayload = {
  authToken: string;
  redirectType: number;
  authCode: string;
  codeVerifier: string;
};

export type AuthorizeSpotifyResponse = {
  success: boolean;
  data: {
    access_token: string;
  };
};
