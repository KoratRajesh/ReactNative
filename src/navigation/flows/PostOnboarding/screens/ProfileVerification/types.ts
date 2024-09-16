export const ProfileVerificationScreenRoutes = [
  'VerificationInstructions',
  'PhotoConfirmation',
  'PoseCameraVerification',
  'PoseVerificationInstructions',
] as const;
export type ProfileVerificationScreenRoute =
  typeof ProfileVerificationScreenRoutes[number];

export type ProfileVerificationScreenStackParamList = {
  VerificationInstructions: undefined;
  PoseVerificationInstructions: undefined;
  PoseCameraVerification: undefined;
  RekogVerification: undefined;
  VerificationTodos: undefined;
  RekogVerificationInit: undefined;
  PhotoConfirmation: {
    photoPath: string;
    isRejectedPose: boolean;
  };
};
