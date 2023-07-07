import { Image } from 'react-native-image-crop-picker';

export const UGCScreenRoutes = ['TnC', 'AddTag'] as const;
export type UGCScreenRoute = typeof UGCScreenRoutes[number];
// import { Image } from "react-native-image-crop-picker";

export type UGCScreenStackParamList = {
  TnC: undefined;
  AddTag: { images: Image[] };
};
