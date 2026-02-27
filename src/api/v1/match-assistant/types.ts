import { CamelCasedPropertiesDeep } from 'type-fest';

export type SectionType =
  | 'POV_MEMES'
  | 'PHOTO_DUMP'
  | 'PROMPTS'
  | 'WATCHLIST'
  | 'ARTISTS'
  | 'UGC_MEMES'
  | 'USER_MEME_INSIGHTS'
  | 'USER_INTERESTS'
  | 'BIO';

export type AiComplimentForMatchV3Raw = {
  data: AiComplimentForMatchDataRaw;
};

type ComplimentItemData = {
  compliments: { suggestion_id: string; text: string }[];
  updatedList: { suggestion_id: string; text: string }[];
  retryCount: number;
  hasApiDataArrived?: boolean;
};

export type AiComplimentForMatchV2Raw = {
  data: {
    compliments: [{ message: string; section: SectionType }];
  };
};

export type AiComplimentForMatchDataRaw = {
  [S in SectionType]: {
    [itemId: number]: ComplimentItemData;
  };
};

export type AiComplimentMeta = {
  id: number;
  url?: string;
  name?: string;
  title?: string;
  prompt?: string;
  response?: string;
  insight_text?: string;
};

export type AiComplimentForMatchData =
  CamelCasedPropertiesDeep<AiComplimentForMatchDataRaw>;
