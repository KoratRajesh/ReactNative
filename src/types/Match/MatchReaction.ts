import { MemeInsight } from '@api/v2/meme-insights/types';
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
    thumbnail_url?: string;
    prompt: string;
    content_type?: string;
  };
  schmooze_predicts?: {
    id: number;
    url?: string;
    thumbnail_url?: string;
    prompt: string;
    prompt_header: string;
    content_type?: string;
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
      thumbnail_url?: string;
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
      thumbnail_url?: string;
      content_type?: string;
    };
    personality_insight?: MemeInsight;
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
  | 'ARTISTS'
  | 'PERSONALITY_INSIGHT';
export interface ComplimentedOnAsset {
  id: number;
  url?: string;
  thumbnail_url?: string;
  content_type?: string;
  meta?: {
    prompt: string;
    bio: string;
  };
}
