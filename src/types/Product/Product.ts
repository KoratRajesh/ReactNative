import { CamelCasedPropertiesDeep } from 'type-fest';

//NOTE: --> ENSURE TITLE LENGTH DOES NOT EXCEED 128 CHARACTERS
export type PurchaseFlowSourceName =
  | 'Profilerec Supervibes'
  | 'Profilerec Compliments'
  | 'Match Chatroom'
  | 'Popular profile'
  | 'FAQ'
  | 'Empty Chats Tab'
  | 'Meme Exhaustion'
  | 'TwoX Profiles Card'
  | 'Empty Schmoozed You Tab'
  | 'Shortcut screen'
  | 'Rematch screen'
  | 'Memes Exhaustion'
  | 'Shortcut Nudge'
  | 'Profilerec Poke'
  | 'Profile Landing Page'
  | 'Profile Landing Page Offer'
  | 'Boost Profile Meme Intro Card'
  | 'Profile Boost Ended Modal'
  | 'Boost Upsell Nudge'
  | 'Feed Screen Widget'
  | 'Deeplink'
  | 'call screen';

//NOTE: --> ENSURE TITLE LENGTH DOES NOT EXCEED 128 CHARACTERS
export type ExhaustionFlowSourceName =
  | 'Compliment Exhaustion'
  | 'Supervibe Exhaustion';

//NOTE: --> ENSURE TITLE LENGTH DOES NOT EXCEED 128 CHARACTERS
export type PremiumDiscountFlowSourceName =
  | 'Subscription Offer Bottom Sheet (Supervibe drop off)'
  | 'Subscription Offer Bottom Sheet (Compliment drop off)';

//NOTE: --> ENSURE TITLE LENGTH DOES NOT EXCEED 128 CHARACTERS
export type ComboOfferFlowSourceName =
  | 'Feed Screen Widget'
  | 'Profile Landing Page'
  | 'Profile Boost Relaunch Popup'
  | 'Purchase Page-Upsell Nudge';

export type ShortcutFlowSourceName = 'Shortcut drop off';
export type TravelPassFlowSourceName = 'Travel Pass';
export type AiPurchaseFlowSourceName =
  | 'Profile Landing Page'
  | 'Edit profile'
  | 'AI for profile intro card'
  | 'Matchrec Success Nudge'
  | 'My Profile Nudge'
  | 'Photo Selection BS'
  | 'Add Prompts'
  | 'Update Profile Nudge'
  | 'Empty Chats Tab'
  | 'Deeplink'
  | 'AI Bot Chat Screen'
  | 'Ongoing Call';
export type OneDayOfferSourceName = 'Profile Landing Page';

export type AiPurchasableGroupTypes =
  | 'CANDLE'
  | 'CHOCOLATE'
  | 'CROWN'
  | 'NOTEBOOK'
  | 'TEA'
  | 'THUGLIFE_SPECS'
  | 'TISSUE_BOX'
  | 'ROSE'
  | 'AI_MESSAGE';
export type NormalPurchasableGroupTypes =
  | 'COMPLIMENT'
  | 'READ_RECEIPT'
  | 'SUBSCRIPTION'
  | 'SUPERLIKE'
  | 'SHORTCUT_PROFILE'
  | 'TWO_X_MEMES'
  | 'POKE'
  | 'BOOST_PROFILE'
  | 'REMATCH'
  | 'CMB__SCP_BSP'
  | 'AI_PROFILE_ASSISTANT'
  | 'BOOST_PROFILE_1_DAY'
  | 'AI_CALL_SECOND'
  | 'TRAVEL_PASS';
export type PurchasableGroupTypes =
  | NormalPurchasableGroupTypes
  | AiPurchasableGroupTypes;
export interface CardMetaItemRaw {
  item_desc_url: string;
  footer_text: string;
  title_desc: string;
}

export type ProductCardMetaRaw = {
  item_desc_url: string;
};

export interface StoreRaw {
  consumable: SKURaw[];
  subscription: SKURaw[];
}
export enum VisibleOn {
  CUPID_AI = 'CUPID_AI',
  RANT_AI = 'RANT_AI',
  ROAST_AI = 'ROAST_AI',
  PURCHASE_SCREEN = 'PURCHASE_SCREEN',
}
export enum OfferVisibleOn {
  MATCH_REC = 'MATCH_REC',
  MEME_SWIPE = 'MEME_SWIPE',
  PURCHASE_SCREEN = 'PURCHASE_SCREEN',
}
export interface SKURaw {
  sku_id: string;
  type: 'CONSUMABLE' | 'NON_CONSUMABLE' | 'SUBSCRIPTION';
  available_on: string;
  group_type: PurchasableGroupTypes;
  visible_on: VisibleOn[];
  baseplans: BaseplanRaw[];
  subscription_group_identifier?: string; // subscription only
  card_meta?: {
    text: string;
    icon_url: string;
  };
}

export interface BaseplanRaw {
  id: string;
  validity_type: string;
  validity_count?: number;
  selectedOfferId?: string;
  price: number;
  price_per_unit?: number;
  price_per_unit_before_discount?: number;
  price_before_discount: number;
  discount_percentage?: number;
  is_popular: boolean;
  items: ItemRaw[];
  sku_id: string;
  label: string;
  is_disabled: boolean;
  price_per_unit_suffix?: string;
  item_desc_url?: string;
  offers: BaseplanOfferRaw[];
}

export interface ItemRaw {
  item_limit_type: string;
  item_limit: number;
  name: Omit<PurchasableGroupTypes, 'SUBSCRIPTION'>;
}

export type BaseplanOfferRaw = {
  id: string;
  visible_on: OfferVisibleOn[];
  desc_url: string;
  price: number;
  price_before_discount: number;
  discount_percentage: number;
  price_per_unit: number;
  price_per_unit_before_discount: number;
};

export type Baseplan = CamelCasedPropertiesDeep<BaseplanRaw>;
export type BaseplanOffer = CamelCasedPropertiesDeep<BaseplanOfferRaw>;
export type SKU = CamelCasedPropertiesDeep<SKURaw>;
export type CardMetaItem = CamelCasedPropertiesDeep<CardMetaItemRaw>;
export type ProductCardMeta = CamelCasedPropertiesDeep<ProductCardMetaRaw>;
export type SKUGrouped = {
  [key in PurchasableGroupTypes]: SKU[];
};
