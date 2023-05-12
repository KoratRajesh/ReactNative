import { CamelCasedPropertiesDeep } from 'type-fest';

export type RawAppData = {
  success: boolean;
  data: {
    gender: string[];
    match_with_gender: string[];
    prompt: string[];
    pronoun: string[];
    delete_profile: {
      header_text: string;
      options: string[];
      options_with_textbox: string[];
    };
    report_profile: {
      chat: {
        options: string[];
      };
      match: {
        options: string[];
      };
    };
    report_post: string[];
    share_platforms: {
      id: number;
      name: string;
    }[];
    ask_a_question_prompts: string[];
  };
};

export type AppData = CamelCasedPropertiesDeep<RawAppData>['data'];
