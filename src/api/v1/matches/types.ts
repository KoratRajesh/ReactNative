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
  userActions?: {
    compliments?: Compliment[];
    isSuperliked?: boolean;
  };
}

interface ReactToMatchAPIPayload extends BaseAPIPayload, ReactToMatchData {
  matchId: number;
  screenType: 'SCHMOOZED_YOU' | 'PENDING_MATCH';
}

interface ReactToMatchAPIRawPayload {
  status: boolean;
  user_actions: {
    compliments?: ComplimentRaw[];
    is_superliked?: boolean;
  };
  screen_type: 'SCHMOOZED_YOU' | 'PENDING_MATCH';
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
