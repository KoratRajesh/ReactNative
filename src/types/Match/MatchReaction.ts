import { CamelCasedPropertiesDeep } from 'type-fest';

export type MatchReaction = 'schmooze' | 'snooze' | 'compliment' | 'superlike';

export interface ComplimentRaw {
  message: string;
  section: 'POV_MEMES' | 'PHOTO_DUMP' | 'PROMPTS' | 'WATCHLIST' | 'ARTISTS';
  complimented_on_asset: ComplimentedOnAsset;
}

export type Compliment = CamelCasedPropertiesDeep<ComplimentRaw>;

export interface ComplimentedOnAsset {
  id: number;
  url?: string;
  meta?: {
    prompt: string;
    bio: string;
  };
}
