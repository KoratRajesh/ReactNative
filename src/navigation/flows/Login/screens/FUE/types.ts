import type { ImageSourcePropType } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { LoginFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<LoginFlowStackParamList, 'FUE'>;

export interface CarouselPageData {
  image: ImageSourcePropType;
  title: string;
}
