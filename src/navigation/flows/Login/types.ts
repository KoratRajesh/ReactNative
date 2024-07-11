import { ConnectedProfile } from '@api/v1/auth/types';

export const LoginFlowRoutes = ['OTP', 'PhoneNumber'] as const;
export type LoginFlowRoute = typeof LoginFlowRoutes[number];

export type LoginFlowStackParamList = {
  PhoneNumber: undefined;
  OTP: { phoneNumber: string };
  FUE: undefined;
  MultipleAccBlocker: {
    data: ConnectedProfile[];
    currentProviderMeta: string;
    onSelectUser: (userLoginMethod: string) => void;
  };
};
