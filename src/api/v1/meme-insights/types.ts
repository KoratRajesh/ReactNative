import { CamelCasedPropertiesDeep } from 'type-fest';

export type MemeInsightResponseRaw = {
  success: boolean;
  data: {
    remaining_swipe_count?: number;
    insights: MemeInsightRaw[];
    first_insight_generated: boolean;
  };
};

export type MemeInsightRaw = {
  insight_text: string;
  highlight_words: string[];
  pattern: string;
  graphic: string;
  gradient: string[];
  status: string;
  id: number;
  share_url: string;
};

export type MemeInsight = CamelCasedPropertiesDeep<MemeInsightRaw>;
