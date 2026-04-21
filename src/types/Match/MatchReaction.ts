import { CamelCasedPropertiesDeep } from 'type-fest';

export type MatchReaction =
  | 'schmooze'
  | 'snooze'
  | 'compliment'
  | 'superlike'
  | 'poke';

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
  ai_message?: string;
  ai_message_similarity_score?: number;
  section: ComplimentSections;
  complimented_on_asset: ComplimentedOnAsset;
  version?: number;
  meta?: {
    pov_memes?: ComplimentPovRaw;
    photo_dump?: {
      id?: number;
      url: string;
      thumbnail_url?: string;
      caption?: string;
    };
    prompts?: {
      prompt: string;
      bio: string;
    };
    watchlist?: {
      id?: number;
      url: string;
      name?: string;
    };
    artists?: {
      id?: number;
      url: string;
      name?: string;
    };
    ugc_memes?: {
      id?: number;
      url: string;
      thumbnail_url?: string;
      content_type?: string;
    };
    user_meme_insights?: {
      insight_text: string;
      highlight_words: string[];
      pattern: string;
      graphic: string;
      gradient: string[];
      id: number;
      is_mothers_day_insight?: boolean;
      prompt_id?: number;
      source?: string | null;
    };
    user_interests?: {
      interests: {
        category_id: number;
        id: number;
        display_name: string;
      }[];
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
  | 'ARTISTS'
  | 'USER_INTERESTS'
  | 'USER_MEME_INSIGHTS'
  | 'BIO';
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
