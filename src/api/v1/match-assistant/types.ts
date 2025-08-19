import { CamelCasedPropertiesDeep } from 'type-fest';

export type GetComplimentForMatchRawResponse = {
  data: {
    compliments: string[];
  };
};

export type GetComplimentForMatchV2RawResponse = {
  data: {
    compliments: {
      message: string;
      section:
        | 'POV_MEMES'
        | 'PHOTO_DUMP'
        | 'PROMPTS'
        | 'WATCHLIST'
        | 'ARTISTS'
        | 'UGC_MEMES'
        | 'USER_MEME_INSIGHTS';
    }[];
  };
};

export type GetComplimentForMatchResponse =
  CamelCasedPropertiesDeep<GetComplimentForMatchRawResponse>;

export type GetComplimentForMatchResponseV2 =
  CamelCasedPropertiesDeep<GetComplimentForMatchV2RawResponse>;
