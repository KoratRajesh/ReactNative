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
  score: number;
  total_uploads: number;
  shares: number;
  bookmarks: number;
  users_reached: number;
  user_right_swipes: number;
  score_display: string;
  total_uploads_display: string;
  shares_display: string;
  bookmarks_display: string;
  users_reached_display: string;
  rank: number;
  profile_image: string;
  name: string;
  current_month_title: string;
  last_month_title: string;
  rank_message: string;
  leaderboard_icon: string;
  is_marked_internal: boolean;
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
  leaderboard_id: number;
  user_id: number;
  score: number;
  total_uploads: number;
  shares: number;
  bookmarks: number;
  users_reached: number;
  score_display: string;
  total_uploads_display: string;
  shares_display: string;
  bookmarks_display: string;
  users_reached_display: string;
  rank: number;
  profile_photo: string;
  name: string;
}

// --------------- UGC Profile ---------------
export type UgcFcLeaderboard = CamelCasedPropertiesDeep<UgcFcLeaderboardRaw>;
export type LeaderboardUser = CamelCasedPropertiesDeep<LeaderboardUserRaw>;
