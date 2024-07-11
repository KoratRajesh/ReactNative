import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LoginFlowStackParamList } from '../../types';
import { ConnectedProfile } from '@api/v1/auth/types';

export type Props = NativeStackScreenProps<
  LoginFlowStackParamList,
  'MultipleAccBlocker'
>;

export type ConnectedAccModalData = {
  data: ConnectedProfile[];
  isVisible: boolean;
  currentProviderMeta: string;
};
