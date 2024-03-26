import { CamelCasedPropertiesDeep } from 'type-fest';

export type MatchReaction = 'schmooze' | 'snooze' | 'compliment' | 'superlike';

export type ComplimentPovRaw = {
  card_type: 'compatible_tags' | 'common_insights' | 'schmooze_predicts';
  compatible_tags?: {
    tags: string[];
    header: string;
  };
  common_insights?: {
    id: number;
    url?: string;
    prompt: string;
    // add thumbnail url here
  };
  schmooze_predicts?: {
    id: number;
    url?: string;
    prompt: string;
    prompt_header: string;
    // add thumbnail url here
  };
};

export interface ComplimentRaw {
  message: string;
  section: ComplimentSections;
  complimented_on_asset: ComplimentedOnAsset;
  version?: number;
  meta?: {
    pov_memes?: ComplimentPovRaw;
    photo_dump?: {
      id?: number;
      url: string;
      // add thumbnail url here
    };
    prompts?: {
      prompt: string;
      bio: string;
    };
    watchlist?: {
      id?: number;
      url: string;
    };
    artists?: {
      id?: number;
      url: string;
    };
    ugc_memes?: {
      id?: number;
      url: string;
      // add thumbnail url here
    };
  };
}

export type Compliment = CamelCasedPropertiesDeep<ComplimentRaw>;
export type ComplimentPov = CamelCasedPropertiesDeep<ComplimentPovRaw>;
export type ComplimentSections =
  | 'POV_MEMES'
  | 'PHOTO_DUMP'
  | 'PROMPTS'
  | 'WATCHLIST'
  | 'UGC_MEMES'
  | 'ARTISTS';
export interface ComplimentedOnAsset {
  id: number;
  url?: string;
  meta?: {
    prompt: string;
    bio: string;
  };
}
