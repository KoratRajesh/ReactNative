export const ProfileVerificationScreenRoutes = [
  'CameraVerification',
  'VerificationInstructions',
] as const;
export type ProfileVerificationScreenRoute =
  typeof ProfileVerificationScreenRoutes[number];

export type ProfileVerificationScreenStackParamList = {
  CameraVerification: undefined;
  VerificationInstructions: undefined;
};
