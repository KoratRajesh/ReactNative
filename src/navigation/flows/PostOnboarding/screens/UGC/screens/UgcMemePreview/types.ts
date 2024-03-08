import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UGCScreenStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  UGCScreenStackParamList,
  'UgcMemePreview'
>;

export type NavigationProp = Props['navigation'];
