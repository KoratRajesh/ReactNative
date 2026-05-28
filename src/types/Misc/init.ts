import { CamelCasedPropertiesDeep } from 'type-fest';
import { MsUploadSources } from '../Profile';
import { NormalPurchasableGroupTypes } from '../Product';
interface Init_Raw {
  ugc_creator_faq_data: {
    guidelines: string;
    terms_and_conditions: string;
  };
  schmoozed_you_config: {
    total_sy_matches_per_page: number;
    compliments_slot_size: number;
  };
  swiggy_valentines_campaign_details: {
    is_offer_active: boolean;
    max_limit_per_day: number;
    max_limit_per_user: number;
    min_message_count: number;
    coupon_code: string;
    link_url: string;
  };
  is_rekog_face_liveness_enabled: boolean;
  is_valentine_campaign_active: boolean;
  is_womens_day_campaign_active: boolean;
  show_positive_reaction_nudge: boolean;
  photo_upload_info: {
    title: string;
    points: string[];
  };
  credentials: RemoteCredentialsPrivate;
  is_offers_flow_enabled: boolean;
  is_connected_account_blocker_enabled: boolean;
  show_price_while_purchase: boolean;
  has_signed_up_via_email: boolean;
  ask_a_question_prompts: string[];
  cancel_subscription: string[];
  prompts_with_categories: {
    category: string;
    prompts: string[];
  }[];
  bio_guide: {
    title: string;
    description: string;
  }[];
  is_invite_your_crush_flow_enabled: boolean;
  exclude_compliment_on_pov_card_types: string[];
  show_update_dating_intentions_bottom_sheet: boolean;
  dating_intention_choices_with_description: {
    icon: string;
    title: string;
    description: string;
  }[];
  onboarding_profile_photo_guide: {
    Male: string[];
    Female: string[];
    'Non-Binary': string[];
  };
  profile_verification_placeholder: {
    images: {
      url: string;
      category: string;
    }[];
    other: {
      icon_url: string;
      text: string;
    }[];
    liveness_data: {
      photo_sensitivity_warning: PhotoSensitivityWarningRaw;
      verification_checklist: string[];
      too_far_warning: {
        title: string;
        uri: string;
      };
      good_fit_warning: {
        title: string;
        uri: string;
      };
    };
  };
  date_safely_data: {
    title: string;
    description: string;
    url: string;
    blurred_url: string;
  }[];
  photo_assistant_data: {
    title: string;
    description: string;
    url: string;
    blurred_url: string;
  }[];
  delete_profile: DeleteProfile;
  gender: string[];
  is_early_user_flow_enabled: boolean;
  is_launched: boolean;
  is_monetization_enabled: boolean;
  is_ugc_enabled: boolean;
  match_with_gender: string[];
  pronouns: string[];
  prompt: string[];
  ugc_moderation_guidelines: {
    icon?: string;
    icon_url?: string;
    text: string;
  }[];
  rating_review_options: {
    options: string[];
    text_options: string[];
  };
  report_post: string[];
  report_profile: ReportProfile;
  restrict_location: boolean;
  share_platforms: SharePlatform[];
  ugc_terms_and_conditions: UgcTermsAndCondition[];
  user_app_config: UserAppConfig;
  is_referral_flow_enabled: boolean;
  tags_for_report_flow: { tag_name: string }[];
  is_spotify_connect_enabled: boolean;
  is_movie_tv_music_enabled_in_onboarding: boolean;
  is_read_receipt_feature_enabled: boolean;
  suggested_interests: {
    artists: ArtistRaw[];
  };
  match_user_count: string;
  customer_support_default_messages: {
    query_message: string;
  };
  faq_list: {
    title: string;
    body: string; // The body will be an HTML string and we will parse it accordingly
  }[];
  is_instagram_connect_enabled: boolean;
  is_incognito_enabled: boolean;
  is_relate_animation_enabled: boolean;
  auto_fill_languages: boolean;
  frequently_selected_languages: string[];
  religious_belief_choices: string[];
  drinking_habit_choices: string[];
  smoking_habit_choices: string[];
  dating_intention_choices: string[];
  is_custom_media_picker_enabled: boolean;
  show_complete_profile_card: boolean;
  show_google_play_payment_modal: boolean;
  ai_call_status: 'FREE' | 'PAID' | 'DISABLED';
  ms_upload_sources: {
    [key in MsUploadSources]: boolean;
  };
  photo_upload_placeholder: {
    images: string[];
    text: {
      male: string;
      female: string;
      non_binary: string;
    };
  };
  is_notification_centre_enabled: boolean;
  aws_upload_sources: Record<string, boolean>;
  delete_profile_with_urls: { text: string; url: string }[];
  schmooze_insta_follower_count: string;
  live_in_cities_count: number;
  live_in_cities_map_url: string;

  schmooze_insta_details: {
    follower_count: string;
    media: [
      {
        type: 'REEL' | 'CAROUSEL_ALBUM' | 'POST';
        url: string;
        ig_link: string;
      }
    ];
  };
  show_rating_card: boolean;
  show_distance_slider: boolean;
  u1_ai_search_placeholder_suggestions: string[];
  all_ugc_related_configs: {
    generate_blurhash: boolean;
    ugc_publish_sections: UgcPublishSection[];
    ugc_publish_section_settings: {
      global: PublishSection;
      meme: PublishSection;
    };
    show_new_bubble_on_profile_section: boolean;
    max_pin: number;
    max_delete: number;
    faq_list: {
      title: string;
      body: string; // The body will be an HTML string and we will parse it accordingly
      visible_for: string[];
    }[];
  };
  bypass_location_version: string;
  show_pause_account: string;
  min_age_allowed_on_app: number;
  is_underage_flow_active: boolean;
  send_session_time_tracking_event_to_backend: boolean;
  send_session_time_tracking_event_to_mixpanel: boolean;
  purchase_screen_offers_map: {
    [key in NormalPurchasableGroupTypes]: {
      is_offer_active: boolean;
      offer_validity_date?: Date;
      discount?: number;
      image_url?: string;
      single_offer_screen_meta?: {
        product_sku_id: string;
        base_plan_identifier: string;
        offer_identifier: string;
      };
    };
  };
  ai_bot_data: {
    purchase_sheet_text_map: {
      cupid: string;
      rant: string;
      roast: string;
      sexual_wellness: string;
    };
    gift_url_map: {
      CANDLE: string;
      CHOCOLATE: string;
      CROWN: string;
      NOTEBOOK: string;
      TEA: string;
      THUGLIFE_SPECS: string;
      TISSUE_BOX: string;
      ROSE: string;
    };
  };
  onb_intro_video: {
    Male: string;
    Female: string;
    'Non-Binary': string;
  };
  match_feedback_config: {
    is_match_feedback_enabled: boolean;
    remaining_match_feedback_count: number;
    max_feedback_section_count: number;
    match_feedback_starting_position: number;
    match_feedback_minimum_spacing: number;
  };
  sy_full_view_nudge_to_schmooze_threshold: number;
  insights_config: {
    empty_state_text: string;
    empty_state_images: string[];
  };
  free_compliment_screen_max_view: number;
  is_ai_compliment_enabled: boolean;
  new_match_expiry_time_hours: number;
  sy_advanced_filter_config: {
    age_range: { min: number; max: number };
    height_range_inches: { min: number; max: number };
    max_distance_km: number;
    dating_intentions_choices: { label: string; value: string }[];
    smoking_habit_choices: { label: string; value: string }[];
    drinking_habit_choices: { label: string; value: string }[];
    languages_choices: { label: string; value: string }[];
    religious_belief_choices: { label: string; value: string }[];
    allow_beyond_max_distance: boolean;
  };
  interest_categories: UserInterestCategoryRaw[];
  is_match_maker_monetization_enabled: boolean;
  matchreaction_fab_variant: string;
  matchmaker_text_variant: string;
}

interface UserInterestCategoryRaw {
  category_id: number;
  category_display_name: string;
  interests: UserInterestRaw[];
}

interface UserInterestRaw {
  id: number;
  name?: string;
  display_name: string;
  is_user_generated: boolean;
  category_id: number;
  is_nsfw?: boolean;
}
interface UgcPublishSection {
  id: number;
  name: string;
}
interface PublishSection {
  publish_sections: {
    id: number;
    name: string;
    icon_url: string;
    title: string;
    description: string;
  }[];
  title: string;
  header: string;
}
interface Options {
  [key: string]: boolean;
}
interface DeleteProfile {
  header_text: string;
  options: Options[];
  options_with_textbox: string[];
}

interface ReportProfile {
  chat: Chat;
  match: Match;
}

// Keep this interface in ascending order of the keys so that it is readable
interface UserAppConfig {
  activityDateSet: string[];
  verifyNudgeModalShown: boolean;
  adEvents: { [key: string]: boolean };
  appKilledAfterYay: boolean;
  appsflyerPostbackSent: boolean;
  chatInterventionShownAt: number;
  checkedInstalledPlatform: boolean;
  clickedInstagramFollow: boolean;
  earlyUserModalShown: boolean;
  editProfileInterventionShownAt: number;
  firstChatroomId: string;
  firstMatchRecShown: boolean;
  matchRecCount: number;
  firstSchmoozedYou: {
    matchId: number;
    reaction: 'schmooze' | 'snooze' | 'cross' | 'superlike' | 'compliment';
  };
  communityMessageSent: boolean;
  firstSchmoozedYouMatchShown: boolean;
  firstTimeComplimentModalShown: boolean;
  firstTimeNewMatchModalShown: boolean;
  hasClosedChatroomSafety: boolean;
  hasRearrangedPhotos: boolean;
  isDateSafetyModalShown: boolean;
  matchFUEShown: boolean;
  notificationPromptShownAt: number;
  rejectedModalShown: boolean;
  schmoozedYouChatroomId: string;
  schmoozedYouIntroductionShown: boolean;
  showReadReceiptContainer: boolean;
  showReadReceiptGuide: boolean;
  showSchmoozedYouIntervention: boolean;
  showSchmoozedYouIntroduction: boolean;
  showWeMetChatroomOptionSheet: boolean;
  showWeMetNewBadge: boolean;
  showWeMetTooltip: boolean;
  test: boolean;
  ugcFtueShown: boolean;
  ugcPrivateSheetTextAppeared: boolean;
  ugcTncAccepted: boolean;
  verificationDisclaimerShown: boolean;
  chatAssistantFTUEShown: boolean;
  communityGuidelinesAccepted: boolean;
  showPromptsTooltip: number;
  swiggyCampaignShownDate: string;
  swiggyCouponChatIds: string[];
  swiggyFirstCouponApiCall: boolean;
  memeVibeModalShown: boolean;
  shownInsightTabTooltip: boolean;
  shownInsightTabIntro: boolean;
  isFreeComplimentAvailable: boolean;
  freeComplimentExpiryTime: number;
  shownFreeComplimentAddedHeader: boolean;
  freeComplimentCardShownCount: number;
  freeComplimentCardShownDate: string;
  // behaviorScore: {
  //   introShown: boolean;
  //   cardShownDate: string;
  //   cardShownCount: number;
  // };
  shownAskAiTooltipInNewMatch: boolean;
  shownShortcutTooltip: boolean;
  showShortcutIntro: boolean;
  hideShortcutTabNewTag: boolean;
  hideAIBotNewTag: boolean;
  shortcutNudgeModal: {
    modalShownCount: number;
    modalShownDate: string;
  };
  poke: {
    showPokeIntro: boolean;
    previousPokeDate: number;
    showPokeNotificationNudge: boolean;
  };
  bookmarkIntro: {
    introModalShown: boolean;
    tooltipShown: boolean;
  };
  boostProfileIntroCardShown: boolean;
  aiForProfileIntroCardShown: boolean;
  aiCompanionIntroCardShown: boolean;
  shownReligiousBelief: boolean;
  travelPassIntroCardShown: boolean;
  hideReferEarnInShareMeme: boolean;
  curatedProfilesIntroCardShown: boolean;
  matchMakerIntroShown: boolean;
  onboardingIdealMatchOpened: boolean;
  onboardingAboutMeOpened: boolean;
  shownSearchIconTooltip: boolean;
  referralNudge: {
    lifetimeShowCount: number;
    lastShownTs: number;
  };
  syAdvancedFilterFTUEShown: boolean;
  undoTipsShown: boolean;
  meetTabClickedDate: string;
  shortcutTabClickedDate: string;
  hideAiSearchStar: boolean;
  shownQuickThingsInMMChat: boolean;
  globalAiSearchCardShown: boolean;
  ugcDiscontinuedSheetShown: boolean;
  ugcDiscontinuedCardShown: boolean;
  viewOnceNudgeShown: boolean;
  hasTriedAiCompanion: boolean;
  hasAiCompanionNudgeCtaClicked: boolean;
  skippedNudgeCardDate: string;
}

interface Chat {
  options: string[];
}

interface Match {
  options: string[];
}

interface SharePlatform {
  id: number;
  name: string;
}

interface UgcTermsAndCondition {
  icon_url?: string;
  icon?: string;
  text: string;
}

interface ArtistRaw {
  external_source: string;
  name: string;
  thumbnail_url: string;
  title: string;
  external_id: string;
}
interface CloudinaryPresets {
  chat: {
    stag: string;
    prod: string;
  };
  user_pics: {
    stag: string;
    prod: string;
  };
  user_memes: {
    stag: string;
    prod: string;
  };
}

interface CloudinaryConfigRaw {
  cloudinary_presets: CloudinaryPresets;
  cloud_name: string;
  cloudinary_domain: string;
}

interface SpotifyKeys {
  client_id: string;
  client_secret: string;
}

interface GSignInWebClientId {
  stag: string;
  prod: string;
}

interface RemoteCredentialsPrivate {
  snapchat_token: string;
  fb_access_token: string;
  snap_app_id: string;
  cloudinary: CloudinaryConfigRaw;
  spotify_keys: SpotifyKeys;
  g_sign_in_web_client_id: GSignInWebClientId;
  instagram_app_id: string;
  tmdb_api_key: string;
  ux_cam_app_key: string;
}

type RemoteCredentialsPublic = {
  g_sign_in_web_client_id: {
    stag: string;
    prod: string;
  };
  appsflyer: {
    keys: {
      app_id: string;
      dev_key: string;
      one_link_id: string;
    };
    other_options: {
      brand_domain: string;
    };
  };
};

type PhotoSensitivityWarningRaw = {
  title: string;
  subtitle: string;
  description: string;
  brightness_icon_url: string;
  danger_icon_url: string;
};

interface InitWatchlistRaw {
  external_source: string;
  name: string;
  thumbnail_url: string;
  title: string;
  external_id: number;
  type: 'movies' | 'tv_shows';
  subtype: string;
  regions: number[];
}

interface InitDataPublicRaw {
  credentials: RemoteCredentialsPublic;
}

type InitData = CamelCasedPropertiesDeep<
  Omit<Init_Raw, 'purchase_screen_offers_map'>
>;
type InitDataPublic = CamelCasedPropertiesDeep<InitDataPublicRaw>;
type UserInterestCategory = CamelCasedPropertiesDeep<UserInterestCategoryRaw>;
type UserInterest = CamelCasedPropertiesDeep<UserInterestRaw>;
type CloudinaryConfig = CamelCasedPropertiesDeep<CloudinaryConfigRaw>;
type InitWatchlist = CamelCasedPropertiesDeep<InitWatchlistRaw>;

export {
  UserInterestRaw,
  UserInterest,
  UserInterestCategory,
  CloudinaryConfig,
  InitData,
  InitDataPublic,
  InitDataPublicRaw,
  InitWatchlist,
  InitWatchlistRaw,
  Init_Raw,
  UserAppConfig,
};
