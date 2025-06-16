import { CamelCasedPropertiesDeep } from 'type-fest';

export type SeedsAPIRawResponseV2Raw = {
  success: boolean;
  data: {
    meme_vibe_seeds: MemeCategorySectionRaw[];
    language_seeds: SeedRaw[];
    filter_seeds: SeedRaw[];
  };
};

export interface MemeCategorySectionRaw {
  category_name: string;
  topics: SeedRaw[];
}

export interface SeedRaw {
  icon_url?: string;
  subtopics?: SeedRaw[];
  tag_name: string;
  tag_title: string;
  tag_id: number;
  is_followed: boolean;
}

export type SeedsAPIRawResponseV2 =
  CamelCasedPropertiesDeep<SeedsAPIRawResponseV2Raw>;
export type MemeCategorySection =
  CamelCasedPropertiesDeep<MemeCategorySectionRaw>;
export type SeedData = CamelCasedPropertiesDeep<SeedRaw>;
