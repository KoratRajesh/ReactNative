import { InsightFilter } from './components/PiFiltersList/types';

export type MpiScreenStackParamList = {
  PersonalityFTU: undefined;
  PersonalityInsightsHome: {
    section?: InsightFilter;
  };
  FirstPersonalityInsights: undefined;
  AllPersonalityInsightsCards: { openLimitModal?: boolean };
};
