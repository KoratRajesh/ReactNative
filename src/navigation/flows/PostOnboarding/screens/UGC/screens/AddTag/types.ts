import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UGCScreenStackParamList } from '../../types';

export type Props = NativeStackScreenProps<UGCScreenStackParamList, 'AddTag'>;

export type CrossButtonProps = {
  onPress: () => void;
};
