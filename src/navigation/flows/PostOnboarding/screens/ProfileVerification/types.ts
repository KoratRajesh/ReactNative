export const ProfileVerificationScreenRoutes = [
  'CameraVerification',
  'VerificationInstructions',
  'PhotoConfirmation',
  'PoseCameraVerification',
  'PoseVerificationInstructions',
] as const;
export type ProfileVerificationScreenRoute =
  typeof ProfileVerificationScreenRoutes[number];

export type ProfileVerificationScreenStackParamList = {
  CameraVerification: undefined;
  VerificationInstructions: undefined;
  PoseVerificationInstructions: undefined;
  PoseCameraVerification: undefined;
  PhotoConfirmation: {
    photoPath: string;
    isRejectedPose: boolean;
  };
};
