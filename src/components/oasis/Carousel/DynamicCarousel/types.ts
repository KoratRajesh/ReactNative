import { CamelCasedPropertiesDeep } from 'type-fest';

export interface Props {
  paginationEnabled?: boolean;
  imageHeight: number;
  imageWidth: number;
  loop?: boolean;
  data: IPov[];
  variant?: 'shadow' | 'normal';
  renderItem: ({ item, index }) => JSX.Element;
  onScrollStart?: () => void;
  onSnapToItem?: (index: number) => void;
}
interface PovRaw {
  post_id: number;
  content_url: string;
  prompt: string;
  tag_id: number;
  humor_match_percentage: number;
  card_type:
    | 'meme(old)'
    | 'compatible_tags'
    | 'common_insights'
    | 'schmooze_predicts';
  content_type: 'image' | 'video';
  meta: {
    compatible_tags?: {
      compatibility_header: string;
      compatible_tags: string[];
    };
    common_insights?: {
      prompt: string;
    };
    schmooze_predicts?: {
      header: string;
      prompt: string;
    };
  };
}

export type IPov = CamelCasedPropertiesDeep<PovRaw>;
