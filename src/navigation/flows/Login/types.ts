export const LoginFlowRoutes = ['FUE', 'Login'] as const;
export type LoginFlowRoute = typeof LoginFlowRoutes[number];

export type LoginFlowStackParamList = {
  FUE: undefined;
  Login: undefined;
};
