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
  VerificationTodos: undefined;
  RekogVerification: undefined;
  PhotoConfirmation: {
    photoPath: string;
    isRejectedPose: boolean;
  };
};
