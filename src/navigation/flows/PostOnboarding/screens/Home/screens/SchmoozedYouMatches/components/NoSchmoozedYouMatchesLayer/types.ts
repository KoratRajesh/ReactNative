import { JSX } from 'react';

export type SyEmptySectionEnum =
  | 'upgrade'
  | 'edit profile'
  | 'verify yourself'
  | 'boost profile';

export type SYCommonEmptyProps = {
  title: string;
  header: JSX.Element;
  button: JSX.Element;
};

export type SYUpgradeNudgeProps = {
  onPressUpgrade: (from: 'button' | 'graphic') => void;
};

export type SYEditProfileNudgeProps = {
  onPressEditProfile: (from: 'button' | 'graphic') => void;
  imageUrl: string;
  isFemale: boolean;
};

export type SYVerifyProfileNudgeProps = {
  onPressVerify: (from: 'button' | 'graphic') => void;
  imageUrl: string;
  isFemale: boolean;
};

export type SYBoostProfileNudgeProps = {
  onPressBoostProfile: (from: 'button' | 'graphic') => void;
};

export type SYNoProfileYetProps = {
  isFemale: boolean;
};

export type SYFallbackStateProps = {
  isFemale: boolean;
  onPressSwipeMemes: () => void;
  isConditionsChecked: boolean;
};
