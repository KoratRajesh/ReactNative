import { CamelCasedPropertiesDeep } from 'type-fest';

export type MemeInsightResponseRaw = {
  success: boolean;
  data: {
    remaining_swipe_count: number | null;
    first_insight_generated: boolean;
    insights: {
      ALL_INSIGHTS: MemeInsightRaw[] | null;
      RELATABLE_INSIGHTS: MemeInsightRaw[] | null;
      NOT_REACTED_INSIGHTS: MemeInsightRaw[] | null;
    };
  };
};

export type MemeInsightRaw = {
  insight_text: string;
  highlight_words: string[];
  prompt_id?: number;
  pattern: string;
  graphic: string;
  gradient: string[];
  status: string;
  id: number;
  share_url: string;
  profile_position?: number;
  created_at?: number;
  is_mothers_day_insight?: boolean;
  source?: 'meme' | 'matchmaker' | null;
  matchmaker_category?: string;
  matchmaker_interview_type?: string;
  matchmaker_category_gradient?: string[];
};

export type MemeInsight = CamelCasedPropertiesDeep<MemeInsightRaw>;
