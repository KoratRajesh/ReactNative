import { JSX } from 'react';

export type SyEmptySectionEnum = 'upgrade' | 'edit profile' | 'verify yourself';

export type SYCommonEmptyProps = {
  title: string;
  header: JSX.Element;
  button: JSX.Element;
};

export type SYUpgradeNudgeProps = {
  onPressUpgrade: () => void;
};

export type SYEditProfileNudgeProps = {
  onPressEditProfile: () => void;
  imageUrl: string;
  isFemale: boolean;
};

export type SYVerifyProfileNudgeProps = {
  onPressVerify: () => void;
  imageUrl: string;
  isFemale: boolean;
};

export type SYNoProfileYetProps = {
  isFemale: boolean;
};

export type SYFallbackStateProps = {
  isFemale: boolean;
  onPressSwipeMemes: () => void;
};
