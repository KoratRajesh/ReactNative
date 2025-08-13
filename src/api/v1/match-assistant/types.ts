import { CamelCasedPropertiesDeep } from 'type-fest';

export type GetComplimentForMatchRawResponse = {
  data: {
    compliments: string[];
  };
};

export type GetComplimentForMatchResponse =
  CamelCasedPropertiesDeep<GetComplimentForMatchRawResponse>;
