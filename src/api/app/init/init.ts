import { fetcher } from '@api/utils';
import { RawAppData, AppData } from './types';

const PATH_PREFIX = '/app';

const fetchAppInitData = async () => {
  const { data, success } = await fetcher<RawAppData>(`${PATH_PREFIX}/init`, {
    method: 'GET',
  });

  if (!success) {
    throw new Error('Failed to fetch payload');
  }
  const payload: AppData = {
    gender: data.gender,
    matchWithGender: data.match_with_gender,
    askAQuestionPrompts: data.ask_a_question_prompts,
    deleteProfile: {
      headerText: data.delete_profile.header_text,
      options: data.delete_profile.options,
      optionsWithTextbox: data.delete_profile.options,
    },
    prompt: data.prompt,
    pronoun: data.pronoun,
    reportPost: data.report_post,
    reportProfile: data.report_profile,
    sharePlatforms: data.share_platforms,
  };
  return payload;
};

export { fetchAppInitData };
