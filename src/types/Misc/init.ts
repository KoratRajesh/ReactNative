import { MatchReaction } from '../Match';
import { MsUploadSources } from '../Profile';
import { CamelCasedPropertiesDeep } from 'type-fest';

interface Init_Raw {
  has_signed_up_via_email: boolean;
  ask_a_question_prompts: string[];
  cancel_subscription: string[];
  is_invite_your_crush_flow_enabled: boolean;
  exclude_compliment_on_pov_card_types: string[];
  date_safely_data: {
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
    watchlist: WatchlistItemRaw[];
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
    }[];
  };
  bypass_location_version: string;
  show_pause_account: string;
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

interface UserAppConfig {
  hasRearrangedPhotos: boolean;
  ugcFtueShown: boolean;
  ugcPrivateSheetTextAppeared: boolean;
  isDateSafetyModalShown: boolean;
  test: boolean;
  ugcTncAccepted: boolean;
  rejectedModalShown: boolean;
  verificationDisclaimerShown: boolean;
  earlyUserModalShown: boolean;
  appsflyerPostbackSent: boolean;

  notificationPromptShownAt: number;
  chatInterventionShownAt: number;
  editProfileInterventionShownAt: number;
  firstMatchRecShown: boolean;
  firstSchmoozedYouMatchShown: boolean;
  schmoozedYouChatroomId: string;
  adEvents: {
    [key: string]: boolean;
  };
  schmoozedYouIntroductionShown: boolean;
  showSchmoozedYouIntervention: boolean;
  appKilledAfterYay: boolean;
  showSchmoozedYouIntroduction: boolean;
  matchFUEShown: boolean;
  checkedInstalledPlatform: boolean;
  firstSchmoozedYou: {
    matchId: number;
    reaction: 'schmooze' | 'snooze' | 'cross' | 'superlike' | 'compliment';
  };
  firstTimeComplimentModalShown: boolean;
  firstTimeNewMatchModalShown: boolean;

  firstChatroomId: string;
  matchReactions: {
    schmoozedYouMatches: {
      matchId: number;
      reaction: MatchReaction;
    }[];
    pendingMatches: {
      matchId: number;
      reaction: MatchReaction;
    }[];
  };
  clickedInstagramFollow: boolean;
  hasClosedChatroomSafety: boolean;
  activityDateSet: string[];
  showReadReceiptContainer: boolean;
  showWeMetTooltip: boolean;
  showWeMetNewBadge: boolean;
  showWeMetChatroomOptionSheet: boolean;
  showReadReceiptGuide: boolean;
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

interface WatchlistItemRaw {
  external_source: string;
  name: string;
  thumbnail_url: string;
  title: string;
  external_id: number;
  type: 'movies' | 'tv_shows';
}

interface ArtistRaw {
  external_source: string;
  name: string;
  thumbnail_url: string;
  title: string;
  external_id: string;
}

type InitData = CamelCasedPropertiesDeep<Init_Raw>;

export { InitData, Init_Raw, UserAppConfig };
