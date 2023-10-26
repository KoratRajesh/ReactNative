import { type LocalImageData } from '@hooks';

export const UGCScreenRoutes = [
  'TnC',
  'AddTag',
  'SearchTag',
  'MemeProfile',
] as const;
export type UGCScreenRoute = typeof UGCScreenRoutes[number];

export type Tag = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
};
export type UGCScreenStackParamList = {
  TnC: undefined;
  AddTag: { images?: LocalImageData[]; searchTags?: Tag[] };
  SearchTag: {
    tags: Tag[];
    onAddCallback: (tags: Tag[]) => void;
  };
  MemeProfile: { canGoBack: boolean };
  CategoryTags: { imageUri: string; mime: string };
  SpecificSeeds: { imageUri: string; mime: string };
  MemeTagging: { images: LocalImageData[] };
};
