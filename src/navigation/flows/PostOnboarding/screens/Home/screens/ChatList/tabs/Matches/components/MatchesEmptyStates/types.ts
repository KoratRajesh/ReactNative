import { JSX } from 'react';
export type Props = {
  hasOutreach: boolean;
};

export type ChEmptySectionEnum =
  | 'compliments'
  | 'supervibes'
  | 'verify yourself'
  | 'edit profile'
  | 'boost profile';

export type ChCommonEmptyProps = {
  title: string;
  header: JSX.Element;
  button: JSX.Element;
};

export type ChComplimentNudgeProps = {
  onPressUpgrade: (from: 'button' | 'graphic') => void;
};

export type ChEditProfileNudgeProps = {
  onPressEditProfile: (from: 'button' | 'graphic') => void;
  imageUrl: string;
  isFemale: boolean;
};

export type ChVerifyProfileNudgeProps = {
  onPressVerify: (from: 'button' | 'graphic') => void;
  imageUrl: string;
  isFemale: boolean;
};

export type ChBoostProfileNudgeProps = {
  onPressBoostProfile: (from: 'button' | 'graphic') => void;
};

export type ChFallbackStateProps = {
  onPressSwipeMemes: () => void;
  onPressSeeWhoLikes: () => void;
  isFemale: boolean;
  hasOutreach: boolean;
  isConditionsChecked: boolean;
};
