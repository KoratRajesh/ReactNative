import { InitData, Init_Raw } from '@types';

const transformInitData = (rawData: Init_Raw) => {
  const { delete_profile, ugc_terms_and_conditions } = rawData;
  const transformedData: InitData = {
    askAQuestionPrompts: rawData.ask_a_question_prompts,
    deleteProfile: {
      headerText: delete_profile.header_text,
      options: delete_profile.options,
      optionsWithTextbox: delete_profile.options_with_textbox,
    },
    gender: rawData.gender,
    matchWithGender: rawData.match_with_gender,
    isMonetizationEnabled: rawData.is_monetization_enabled,
    isUgcEnabled: rawData.is_ugc_enabled,
    prompt: rawData.prompt,
    pronouns: rawData.pronouns,
    reportPost: rawData.report_post,
    reportProfile: rawData.report_profile,
    sharePlatforms: rawData.share_platforms,
    ugcTermsAndConditions: ugc_terms_and_conditions.map((tnc) => {
      return {
        iconUrl: tnc.icon_url,
        text: tnc.text,
      };
    }),
    restrictLocation: rawData.restrict_location,
    isLaunched: rawData.is_launched,
    isEarlyUserFlowEnabled: rawData.is_early_user_flow_enabled,
    userAppConfig: {
      test: rawData.user_app_config.test ?? false,
      ufoLaunched: rawData.user_app_config.ufoLaunched ?? false,
      ugcTncAccepted: rawData.user_app_config.ugcTncAccepted ?? false,
      matchRecCount: rawData.user_app_config.matchRecCount ?? 0,
      rejectedModalShown: rawData.user_app_config.rejectedModalShown ?? false,
      verificationDisclaimerShown:
        rawData.user_app_config.verificationDisclaimerShown ?? false,
      earlyUserModalShown: rawData.user_app_config.earlyUserModalShown ?? false,
      appsflyerPostbackSent:
        rawData.user_app_config.appsflyerPostbackSent ?? false,
    },
    cancelSubscription: rawData.cancel_subscription,
  };
  return transformedData;
};

export default transformInitData;
