import { CamelCasedPropertiesDeep } from 'type-fest';

// --------------- UGC FC Leaderboard ---------------
export type GetUgcFcLeaderboardAPIPayload = {
  authToken: string;
  abortSignal?: AbortSignal;
};

export type GetUgcFcLeaderboardAPIResponse = {
  success: boolean;
  data: UgcFcLeaderboardRaw;
};

export interface UgcFcLeaderboardRaw {
  ugc_stats: UserStatRaw;
  leaderboard_top_10_fc: LeaderboardUserRaw[];
  leaderboard_last_month_top_3_fc: LeaderboardUserRaw[];
  top_3_cards: Top3CardsRaw[];
}

export interface UserStatRaw {
  user_id: number;
  score: string;
  total_uploads: string;
  shares: string;
  bookmarks: string;
  users_reached: string;
  rank: number;
  profile_image: string;
  name: string;
  current_month_title: string;
  last_month_title: string;
  rank_message: string;
  leaderboard_icon: string;
}
export interface Top3CardsRaw {
  rank: number;
  number_url: string;
  badge_bg_url: string;
  bs_url: string;
  heading: string;
  para1: string;
  banner: string;
  highlight_color: string;
}

export interface LeaderboardUserRaw {
  user_id: number;
  score: string;
  total_uploads: string;
  shares: string;
  bookmarks: string;
  users_reached: string;
  rank: number;
  profile_photo: string;
  name: string;
}

// --------------- UGC Profile ---------------
export type UgcFcLeaderboard = CamelCasedPropertiesDeep<UgcFcLeaderboardRaw>;
