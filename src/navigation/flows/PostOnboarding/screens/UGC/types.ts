import { type LocalImageData } from '@hooks';
import { NewUgcMeme } from '@types';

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
  FcTnC: { showGuidelines: boolean };
  MemeProfile: {
    canGoBack: boolean;
    initialTab?: number;
    firstUpload?: boolean;
    openAddMeme?: boolean;
  };
  CategoryTags: { imageUri: string; mime: string };
  SpecificSeeds: { imageUri: string; mime: string };
  MemeTagging: {
    images: LocalImageData[];
    meme?: NewUgcMeme;
    initialTabCallback?: (tabIndex: number) => void;
  };
  Moderation: undefined;
  UgcGuidelines: undefined;
  UgcFTUE: undefined;
  UgcMemePreview: { index: number; publishSection: number };
  UgcActions: { ugcMemeId: number };
  UgcFaq: undefined;
  UgcUserLeaderboard: undefined;
};
