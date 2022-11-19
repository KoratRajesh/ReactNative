import { ImageSourcePropType } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '@navigation';

import { ScreenRoutes } from '@routes';

export type Props = NativeStackScreenProps<
  RootStackParamList,
  ScreenRoutes.FUE
>;

export interface CarouselPageData {
  image: ImageSourcePropType;
  title: string;
}
