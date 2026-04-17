import { InsightFilter } from './components/PiFiltersList/types';

export type MpiScreenStackParamList = {
  PersonalityFTU: undefined;
  PersonalityInsightsHome: {
    section?: InsightFilter;
    targetInsightId?: number;
    fromMatchmaker?: boolean;
    source?:
      | 'Top Nav'
      | 'Match Maker Result'
      | 'Profile Landing'
      | 'Snackbar'
      | 'Exhaustion Card'
      | 'Edit Profile';
  };
  FirstPersonalityInsights: undefined;
  AllPersonalityInsightsCards: { openLimitModal?: boolean };
};
