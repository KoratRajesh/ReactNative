import { CamelCasedPropertiesDeep } from 'type-fest';

export type SectionType =
  | 'POV_MEMES'
  | 'PHOTO_DUMP'
  | 'PROMPTS'
  | 'WATCHLIST'
  | 'ARTISTS'
  | 'UGC_MEMES'
  | 'USER_MEME_INSIGHTS';

export type AiComplimentForMatchV3Raw = {
  data: {
    [S in SectionType]: {
      [itemId: number]: string[];
    }[];
  };
};

export type AiComplimentForMatchV3 =
  CamelCasedPropertiesDeep<AiComplimentForMatchV3Raw>;
