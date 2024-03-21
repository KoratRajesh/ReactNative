import { type LocalImageData } from '@hooks';

export const UGCScreenRoutes = ['TnC', 'AddTag', 'MemeProfile'] as const;
export type UGCScreenRoute = typeof UGCScreenRoutes[number];

export type Tag = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
};
export type UGCScreenStackParamList = {
  TnC: undefined;
  MemeProfile: {
    canGoBack: boolean;
    initialTab?: number;
    firstUpload?: boolean;
  };
  CategoryTags: { imageUri: string; mime: string };
  SpecificSeeds: { imageUri: string; mime: string };
  MemeTagging: {
    images: LocalImageData[];
    initialTabCallback?: (tabIndex: number) => void;
  };
  Moderation: undefined;
  UgcGuidelines: undefined;
  UgcFTUE: undefined;
  UgcMemePreview: {
    index: number;
    publishSection: number;
    showControls?: boolean;
  };
  UgcActions: { ugcMemeId: number };
  UgcFaq: undefined;
  ReTagging: {
    images: LocalImageData[];
    prevState: Set<number>;
    updatedState: Set<number>;
    memeId: number;
  };
};
