export const LoginFlowRoutes = ['OTP', 'PhoneNumber'] as const;
export type LoginFlowRoute = typeof LoginFlowRoutes[number];

export type LoginFlowStackParamList = {
  PhoneNumber: undefined;
  OTP: { phoneNumber: string };
  FUE: undefined;
  MultipleAccBlocker: undefined;
};
