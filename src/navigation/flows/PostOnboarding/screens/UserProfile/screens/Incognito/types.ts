import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UserProfileScreenStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  UserProfileScreenStackParamList,
  'UserProfileIncognito'
>;

export type IncognitoNavProp = Props['navigation'];
