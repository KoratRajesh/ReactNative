import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SharedScreenStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  SharedScreenStackParamList,
  'SingleMeme'
>;

export type NavigationProp = Props['navigation'];
