interface InitResponseRayload {
  success: boolean;
  data: Init_Raw;
}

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
}

interface DeleteProfile {
  header_text: string;
  options: string[];
  options_with_textbox: string[];
}

interface ReportProfile {
  chat: Chat;
  match: Match;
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

export { InitResponseRayload, Init_Raw };
