export const UGCScreenRoutes = [
  'TnC',
  'AddTag',
  'SearchTag',
  'MemeProfile',
] as const;
export type UGCScreenRoute = typeof UGCScreenRoutes[number];
// import { Image } from "react-native-image-crop-picker";
export type ImageData = {
  path: string;
  mime: string;
  data: string | null | undefined;
};
export type Tag = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
};
export type UGCScreenStackParamList = {
  TnC: undefined;
  AddTag: { images?: ImageData[]; searchTags?: Tag[] };
  SearchTag: {
    tags: Tag[];
    onAddCallback: (tags: Tag[]) => void;
  };
  MemeProfile: { canGoBack: boolean };
  CategoryTags: { imageUri: string };
  SpecificSeeds: { imageUri: string };
};
