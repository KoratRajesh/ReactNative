import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { LoginFlowStackParamList } from '../../types';
import { ConnectedProfile } from '@api/v1/auth/types';

export type Props = NativeStackScreenProps<
  LoginFlowStackParamList,
  'PhoneNumber'
>;

export type ConnectedAccModalData = {
  data: ConnectedProfile[];
  isVisible: boolean;
  currentProviderMeta: string;
};

export type LoginFormRef = {
  saveNumber: (phoneNumber?: string) => Promise<void>;
};

export type PhoneNumberNavProp = Props['navigation'];
