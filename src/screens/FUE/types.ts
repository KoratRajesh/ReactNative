import { ImageSourcePropType } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '@navigation';

export type Props = NativeStackScreenProps<RootStackParamList, 'FUE'>;

export interface CarouselPageData {
  image: ImageSourcePropType;
  title: string;
}
