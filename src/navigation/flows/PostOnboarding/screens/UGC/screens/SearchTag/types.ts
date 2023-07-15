import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UGCScreenStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  UGCScreenStackParamList,
  'SearchTag'
>;

export type Tag = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
};
