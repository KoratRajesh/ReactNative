import { CamelCasedPropertiesDeep } from 'type-fest';

interface Init_Raw {
  gender: string[];
  match_with_gender: string[];
  prompt: string[];
  pronouns: string[];
  delete_profile: DeleteProfile;
  report_profile: ReportProfile;
  report_post: string[];
  share_platforms: SharePlatform[];
  ask_a_question_prompts: string[];
  ugc_terms_and_conditions: UgcTermsAndCondition[];
  user_app_config: UserAppConfig;
  restrict_location: boolean;
  is_launched: boolean;
  is_early_user_flow_enabled: boolean;
  is_monetization_enabled: boolean;
  is_ugc_enabled: boolean;
  cancel_subscription: string[];
  rating_review_options: {
    options: string[];
    text_options: string[];
  };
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
  test: boolean;
  ufoLaunched: boolean;
  ugcTncAccepted: boolean;
  matchRecCount: number;
  rejectedModalShown: boolean;
  verificationDisclaimerShown: boolean;
  earlyUserModalShown: boolean;
  appsflyerPostbackSent: boolean;
  notificationInterventionShownAt: number;
  chatInterventionShownAt: number;
  editProfileInterventionShownAt: number;
  firstMatchShown: boolean;
  firstSchmoozedYouShown: boolean;
  schmoozedYouChatroomId: string;
  memeFUEShown: boolean;
  adEvents: {
    [key: string]: boolean;
  };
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
  icon_url: string;
  text: string;
}

type InitData = CamelCasedPropertiesDeep<Init_Raw>;

export { InitData, Init_Raw, UserAppConfig };
