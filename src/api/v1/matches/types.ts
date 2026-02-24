import { MatchRaw } from '@api/v3/matches/types';
import type { Compliment, ComplimentRaw, MatchReaction } from '@types';
import { CamelCasedPropertiesDeep } from 'type-fest';
import { AvailableItemRaw } from '../products/types';
import { AdvancedFilters } from '@api/v5/matches/types';

export interface InviteCrushAPIResponse {
  success: boolean;
  data: {
    message: 'ALREADY_INVITED';
  };
}

interface BaseAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

interface BaseAPIResponse {
  success: boolean;
}

interface ReactToMatchData {
  extendedFeature?: number;
  status: MatchReaction;
  screenType:
    | 'SCHMOOZED_YOU'
    | 'PENDING_MATCH'
    | 'PENDING_MATCH_SCM_YOU_REC'
    | 'SHORTCUT'
    | 'AI_SEARCH'
    | 'U1_AI_SEARCH_REVEAL'
    | 'U1_AI_SEARCH_PENDING'
    | 'U1_ORACLE_CURATED_REVEAL'
    | 'U1_ORACLE_CURATED_PENDING';
  matchReaction: MatchReaction;
  popularProfileNudgeMeta?: {
    nudgedFor: 'COMPLIMENT' | 'SUPERLIKE' | 'NA' | 'ALL'; // The action for which the user was nudged
    userAction: 'SKIPPED' | 'REACTED' | 'NA'; // If reacted through nudge, send action accordingly, otherwise send SKIPPED
    nudgePrompted: boolean; // If the user has been prompted for nudge
  };
  userActions?: {
    compliments?: Compliment[];
    isSuperliked?: boolean;
  };
  nudge_to_verify_meta?: { is_nudged: boolean };
  complimentBuyDropOffNudgeMeta?: {
    nudgeShown: boolean;
  };
  boostNudgeMeta?: {
    boostNudgeFlag: boolean;
  };
  screenTimeMs?: number;
}

interface OtherUserFeedbackPayload {
  artist_ids?: number[];
  bio_prompt_responses?: {
    prompt: string;
    response: string;
    is_external: boolean;
  }[];
  drinking_habit?: string;
  height?: string;
  hometown?: string;
  language?: string[];
  match_compatibility?: boolean;
  movie_ids?: number[];
  school?: string;
  tv_show_ids?: number[];
  ugc_memes_ids?: number[];
  user_media_ids?: number[];
  user_meme_insights_ids?: number[];
  work?: string;
}

interface ReactToMatchAPIPayload extends BaseAPIPayload {
  matchId: number;
  payload: ReactToMatchData;
}

interface ReactToMatchAPIRawPayload {
  status: boolean;
  user_actions: {
    compliments?: ComplimentRaw[];
    is_superliked?: boolean;
  };
  screen_type:
    | 'SCHMOOZED_YOU'
    | 'PENDING_MATCH'
    | 'PENDING_MATCH_SCM_YOU_REC'
    | 'SHORTCUT'
    | 'AI_SEARCH'
    | 'U1_AI_SEARCH_REVEAL'
    | 'U1_AI_SEARCH_PENDING'
    | 'U1_ORACLE_CURATED_REVEAL'
    | 'U1_ORACLE_CURATED_PENDING';
  match_reaction: MatchReaction;
  nudge_to_verify_meta?: { is_nudged: boolean };
  /*
   Only required in pending match reactions and not is schmoozed you reactions
   */
  popular_profile_nudge_meta?: {
    nudged_for: 'COMPLIMENT' | 'SUPERLIKE' | 'NA' | 'ALL'; // The action for which the user was nudged
    user_action: 'SKIPPED' | 'REACTED' | 'NA'; // If reacted through nudge, send action accordingly, otherwise send SKIPPED
    nudge_prompted: boolean; // If the user has been prompted for nudge
  };
  compliment_buy_drop_off_nudge_meta?: {
    nudge_shown: boolean;
  };
  boost_nudge_meta?: {
    boost_nudge_flag: boolean;
  };
  screen_time_ms?: number;
}

type ReactToMatchAPIResponse = {
  success: boolean;
  data: {
    purchased_item_details: AvailableItemRaw;
  };
};

export interface InvitedCrushAPIRawResponse {
  success: boolean;
  data: InvitedCrushDataRaw;
}

type InvitedCrushDataRaw = {
  candidate_details: {
    name: string;
    state:
      | 'INVITE_SENT'
      | 'CRUSH_ON_APP'
      | 'NOT_COMPATIBLE'
      | 'COMPATIBILITY_SURGE'
      | 'LEFT_THE_APP'
      | 'NOT_ACTIVE'
      | 'USER_SCHMOOZED'
      | 'USER_SNOOZED'
      | 'MATCH_CREATED'
      | 'OTHER_USER_SNOOZED'
      | 'OTHER_USER_SCHMOOZED';
    profile_photo: string;
    chatroom_id: string;
    crush_details: {
      provider_meta: string;
      description: string;
      invited_date_msg: string;
      name: string;
    };
  }[];
  total_count: number;
};

type InvitedCrushData = CamelCasedPropertiesDeep<InvitedCrushDataRaw>;

type GetMatchEquationAPIPayload = BaseAPIPayload;

interface GetMatchEquationAPIResponse extends BaseAPIResponse {
  data: { match_equation: number[] };
}

interface GetSingleSchmoozedYouMatchAPIPayload extends BaseAPIPayload {
  otherUserId: number;
}

type GetUndoSnoozeProfilesAPIPayload = BaseAPIPayload;
interface GetUndoSnoozeProfilesAPIResponse extends BaseAPIResponse {
  data: {
    user_variant: string;
    profiles: {
      SCHMOOZED_YOU: MatchRaw;
      PENDING_MATCH: MatchRaw;
      SHORTCUT: MatchRaw;
      U1_AI_SEARCH_REVEAL: MatchRaw;
    };
  };
}

interface GetSingleSchmoozedYouMatchAPIResponse extends BaseAPIResponse {
  data: MatchRaw;
}

interface GetSyFiltersAPIResponseRaw extends BaseAPIResponse {
  data: {
    only_verified_profiles: boolean;
  };
}

interface UpdateSyFiltersPayload extends BaseAPIPayload {
  payload: {
    only_verified_profiles: boolean;
  };
}
interface UpdateOracleFeedbackPayload extends BaseAPIPayload {
  payload: {
    feedback_text: string;
  };
}

interface GetShowFeedbackAPIResponseRaw extends BaseAPIResponse {
  success: boolean;
  data: boolean;
}
interface AdvancedFiltersAPIResponse {
  success: boolean;
  data: AdvancedFilters;
}

interface GetShowFeedbackPayload extends BaseAPIPayload {
  otherUserId: number;
}
interface MatchFeedbackPayload extends BaseAPIPayload {
  payload: OtherUserFeedbackPayload;
  otherUserId: number;
}

interface SetAdvancedFiltersPayload {
  min_age?: number;
  max_age?: number;
  min_height_inches?: number;
  max_height_inches?: number;
  max_distance_km?: number;
  dating_intentions?: string[];
  smoking_habit?: string[];
  drinking_habit?: string[];
  languages?: string[];
  religious_belief?: string[];
  allow_beyond_max_distance?: boolean;
}
interface AdvancedFiltersPayload extends BaseAPIPayload {
  payload: SetAdvancedFiltersPayload;
}

type GetSyFiltersAPIResponse =
  CamelCasedPropertiesDeep<GetSyFiltersAPIResponseRaw>;

type GetShowFeedbackAPIResponse =
  CamelCasedPropertiesDeep<GetShowFeedbackAPIResponseRaw>;

export type {
  BaseAPIResponse,
  GetMatchEquationAPIPayload,
  GetMatchEquationAPIResponse,
  GetShowFeedbackAPIResponse,
  GetShowFeedbackAPIResponseRaw,
  GetShowFeedbackPayload,
  GetSingleSchmoozedYouMatchAPIPayload,
  GetSingleSchmoozedYouMatchAPIResponse,
  GetSyFiltersAPIResponse,
  GetSyFiltersAPIResponseRaw,
  GetUndoSnoozeProfilesAPIPayload,
  GetUndoSnoozeProfilesAPIResponse,
  InvitedCrushData,
  InvitedCrushDataRaw,
  MatchFeedbackPayload,
  OtherUserFeedbackPayload,
  ReactToMatchAPIPayload,
  ReactToMatchAPIRawPayload,
  ReactToMatchAPIResponse,
  ReactToMatchData,
  UpdateSyFiltersPayload,
  SetAdvancedFiltersPayload,
  AdvancedFiltersPayload,
  AdvancedFiltersAPIResponse,
  UpdateOracleFeedbackPayload,
};
