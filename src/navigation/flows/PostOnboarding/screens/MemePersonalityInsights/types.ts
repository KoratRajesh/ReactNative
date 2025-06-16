import { InsightFilter } from './components/PiFiltersList/types';

export type MpiScreenStackParamList = {
  PersonalityFTU: undefined;
  PersonalityInsightsHome: {
    forAddInsight?: boolean;
    section?: InsightFilter;
  };
  FirstPersonalityInsights: undefined;
  AllPersonalityInsightsCards: { openLimitModal?: boolean };
};
