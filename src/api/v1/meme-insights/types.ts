import { MemeInsightRaw } from '@api/v2/meme-insights/types';
import { CamelCasedPropertiesDeep } from 'type-fest';

export type MyMemeInsightResponseRaw = {
  success: boolean;
  data: {
    insights: MemeInsightRaw[];
  };
};

export type MemeInsight = CamelCasedPropertiesDeep<MemeInsightRaw>;
