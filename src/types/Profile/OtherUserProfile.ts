import { CamelCasedPropertiesDeep } from 'type-fest';
import { Gender } from './Gender';
import { MatchUgcMemesRaw } from '@api/v3/matches/types';
import { Prompt } from './Prompt';
import { MemeInsightRaw } from '@api/v2/meme-insights/types';
import { UserInterestRaw } from '@types';

interface MatchCompatibilityRaw {
  pov: PovRaw[];
  show_card: boolean;
  version: number;
}

export type CardDetailsRaw = {
  compatible_tags?: {
    tags: string[];
    header: string;
  };
  common_insights?: {
    prompt: string;
  };
  schmooze_predicts?: {
    prompt: string;
    prompt_header: string;
  };
};

interface PovRaw {
  post_id: number;
  content_url: string;

  content_blurhash: string; // make it optional
  prompt: string;
  card_type: 'compatible_tags' | 'common_insights' | 'schmooze_predicts';
  content_type: 'image' | 'video';
  card_details: CardDetailsRaw;
  thumbnail_url: string;
}

interface MatchDetailsRaw {
  humor_match_percentage: number;
  chatroom_id: string;
  other_user_status: boolean;
  other_user_meta: OtherUserMetaRaw;
  location_text: string;
  is_bff_match: boolean;
}

interface OtherUserMetaRaw {
  note_text: string;
}

interface OtherUserProfileRaw {
  activity_status: string | null;
  prompt: string;
  pronouns: string[];
  user_media: UserMediaRaw[];
  dob: Date;
  user_id: number;
  bio: string;
  user_bio?: Prompt;
  first_name: string;
  gender: Gender;
  ugc_user_data: UgcUserDataRaw;
  watchlist: WatchlistRaw[];
  artists: ArtistRaw[];
  memes: string[];
  is_profile_verified: boolean;
  occupational_status: string;
  work: string;
  school: string;
  hometown: string;
  dating_intentions: string;
  religious_belief: string;
  profile_completion_percentage: number;
  height: string;
  drinking_habit: string;
  smoking_habit: string;
  languages: string[];
  bio_prompt_responses: Prompt[];
  user_meme_insights: MemeInsightRaw[];
  likeability_percentage?: number;
  match_action_on_user_count?: number;
  sunsign: string;
  user_interests: UserInterestRaw[];
  allPrompts: Prompt[];
}

interface ArtistRaw {
  id: number;
  external_id: string;
  external_source: string;
  title: string;
  name: string;
  thumbnail_url: string;
}

interface UgcUserDataRaw {
  right_swipes: string;
  badge_url: string;
  total_memes: string;
  state: string;
  type: string;
  profile_ugc_memes: {
    total_count: number;
    items: MatchUgcMemesRaw[];
  };
}

interface UserMediaRaw {
  photo_url: string;
  user_media_id: number;
  media_type: string;
  content_blurhash: string;
  caption?: string;
}

interface WatchlistRaw {
  id: number;
  external_id: number;
  external_source: string;
  title: string;
  name: string;
  thumbnail_url: string;
  type: string;
}

export interface OtherProfileRaw {
  other_user_profile: OtherUserProfileRaw;
  match_details: MatchDetailsRaw;
  match_compatibility: MatchCompatibilityRaw;
  is_oracle_match?: boolean;
}
export type OtherProfile = CamelCasedPropertiesDeep<OtherProfileRaw>;
