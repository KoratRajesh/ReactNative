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
  data: AiComplimentForMatchDataRaw;
};

export type AiComplimentForMatchDataRaw = {
  [S in SectionType]: {
    [itemId: number]: string[];
  };
};

export type AiComplimentMeta = {
  id: number;
  url?: string;
  prompt?: string;
  response?: string;
  insight_text?: string;
};

export type AiComplimentForMatchData =
  CamelCasedPropertiesDeep<AiComplimentForMatchDataRaw>;
