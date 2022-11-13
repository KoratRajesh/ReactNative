import { ImageSourcePropType } from 'react-native';
import { ParamListBase } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export interface Props {
  navigation?: NativeStackNavigationProp<ParamListBase>;
}

export interface CarouselPageData {
  image: ImageSourcePropType;
  title: string;
}
