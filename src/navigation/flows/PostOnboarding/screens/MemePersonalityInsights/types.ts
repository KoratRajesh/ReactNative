import { InsightFilter } from './components/PiFiltersList/types';

export type MpiScreenStackParamList = {
  PersonalityFTU: undefined;
  PersonalityInsightsHome: {
    section?: InsightFilter;
    targetInsightId?: number;
    fromMatchmaker?: boolean;
  };
  FirstPersonalityInsights: undefined;
  AllPersonalityInsightsCards: { openLimitModal?: boolean };
};
