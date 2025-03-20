import { ConnectedProfile } from '@api/v1/auth/types';

export const LoginFlowRoutes = ['OTP', 'PhoneNumber'] as const;
export type LoginFlowRoute = typeof LoginFlowRoutes[number];

export type LoginFlowStackParamList = {
  PhoneNumber: {
    phoneNumber?: string;
    openGamilLogin?: boolean;
    openAppleLogin?: boolean;
  };
  OTP: { phoneNumber: string };
  FUE: undefined;
  UnderAgeBlocker: { dobTs: string; email?: string; userId: number };
  MultipleAccBlocker: {
    data: ConnectedProfile[];
    providerMeta: string;
    onSelectUser: (userLoginMethod: string) => void;
  };
};
