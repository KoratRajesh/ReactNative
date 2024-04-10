import type { Compliment, ComplimentRaw, MatchReaction } from '@types';
import { CamelCasedPropertiesDeep } from 'type-fest';

interface PurchasedItemDetailsRaw {
  items_allocated: {
    compliment: number;
    superlike: number;
    two_x_memes: number;
  };
  items_available: {
    superlike: number;
    compliment: number;
    two_x_memes: number;
  };
  premium_details: {
    validity_type: string;
    subscription_start_date: string;
    subscription_end_date: string;
    available_on: string;
    sku_id: string;
    entitlement_id: number;
    auto_renew_enabled: boolean;
    renewal_date: string;
  };
}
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
  status: MatchReaction;
  screenType: 'SCHMOOZED_YOU' | 'PENDING_MATCH';
  matchReaction: MatchReaction;
  popularProfileNudgeMeta?: {
    nudgedFor: 'COMPLIMENT' | 'SUPERLIKE' | 'NA'; // The action for which the user was nudged
    userAction: 'SKIPPED' | 'REACTED' | 'NA'; // If reacted through nudge, send action accordingly, otherwise send SKIPPED
    nudgePrompted: boolean; // If the user has been prompted for nudge
  };
  userActions?: {
    compliments?: Compliment[];
    isSuperliked?: boolean;
  };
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
  screen_type: 'SCHMOOZED_YOU' | 'PENDING_MATCH';
  match_reaction: MatchReaction;
  /*
   Only required in pending match reactions and not is schmoozed you reactions
   */
  popular_profile_nudge_meta?: {
    nudged_for: 'COMPLIMENT' | 'SUPERLIKE' | 'NA'; // The action for which the user was nudged
    user_action: 'SKIPPED' | 'REACTED' | 'NA'; // If reacted through nudge, send action accordingly, otherwise send SKIPPED
    nudge_prompted: boolean; // If the user has been prompted for nudge
  };
}

type ReactToMatchAPIResponse = {
  success: boolean;
  data: {
    purchased_item_details: PurchasedItemDetailsRaw;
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

export type {
  GetMatchEquationAPIPayload,
  GetMatchEquationAPIResponse,
  ReactToMatchAPIPayload,
  ReactToMatchAPIRawPayload,
  ReactToMatchAPIResponse,
  ReactToMatchData,
  InvitedCrushDataRaw,
  InvitedCrushData,
};
