//NOTE: --> ENSURE TITLE LENGTH DOES NOT EXCEED 128 CHARACTERS
export type PurchaseFlowSourceName =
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
  | 'Feed Screen Widget'
  | 'Deeplink'
  | 'call screen'
  | 'U1 Profile'
  | 'Shortcut Profile'
  | 'U1 Profile | Popular Nudge'
  | 'Shortcut Profile | Popular Nudge'
  | 'Schmoozed You Screen'
  | 'blurred-locked profiles'
  | 'Advanced Filters Screen'
  | 'Meme Card';

//NOTE: --> ENSURE TITLE LENGTH DOES NOT EXCEED 128 CHARACTERS
export type ExhaustionFlowSourceName =
  | 'Compliment Exhaustion'
  | 'Supervibe Exhaustion';
export type DropoffOffersFlowSourceName = 'Supervibe' | 'Compliment';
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
  | 'Ongoing Call'
  | 'Empty Chats Tab';

export type PremiumTiersFlowSourceName =
  | 'Profile Landing Page'
  | 'Widget Deeplink'
  | 'Empty Schmoozed You Tab'
  | 'Deeplink'
  | 'Tips Card'
  | 'Notification Click'
  | 'Incognito Mode Popup'
  | 'Subscription Tier Nudge'
  | 'Upsell Nudge - Unlimited Likes'
  | 'Upsell Nudge - Advanced Filters'
  | 'FAQ';

export type DropoffOffersSourceName = 'Dropoff interventions';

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
  | 'SUPERLIKE'
  | 'COMPLIMENT'
  | 'READ_RECEIPT'
  | 'SHORTCUT_PROFILE'
  | 'TWO_X_MEMES'
  | 'POKE'
  | 'BOOST_PROFILE'
  | 'BOOST_PROFILE_1_DAY'
  | 'REMATCH'
  | 'CMB__SCP_BSP'
  | 'AI_PROFILE_ASSISTANT'
  | 'AI_CALL_SECOND'
  | 'TRAVEL_PASS'
  | 'UNDO_SNOOZE'
  | 'U1_AI_SEARCH_REVEAL'
  | 'SUBSCRIPTION'
  | 'SUBSCRIPTION_PLUS'
  | 'SUBSCRIPTION_VIP'
  | 'SY_ADVANCED_FILTER'
  | 'SY_UNLIMITED_LIKES'
  | 'INCOGNITO_MODE';
export type PurchasableGroupTypes =
  | NormalPurchasableGroupTypes
  | AiPurchasableGroupTypes;
