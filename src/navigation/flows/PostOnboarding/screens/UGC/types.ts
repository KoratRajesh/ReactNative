export const UGCScreenRoutes = ['TnC', 'AddTag'] as const;
export type UGCScreenRoute = typeof UGCScreenRoutes[number];
// import { Image } from "react-native-image-crop-picker";
export type ImageData = {
  path: string;
  mime: string;
  data: string | null | undefined;
};
export type UGCScreenStackParamList = {
  TnC: undefined;
  AddTag: { images: ImageData[] };
};
