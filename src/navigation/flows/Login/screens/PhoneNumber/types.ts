import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { LoginFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  LoginFlowStackParamList,
  'PhoneNumber'
>;

export type LoginFormRef = {
  saveNumber: (phoneNumber?: string) => Promise<void>;
};

export type PhoneNumberNavProp = Props['navigation'];
