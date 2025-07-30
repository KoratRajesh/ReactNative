import { JSX } from 'react';
export type Props = {
  hasOutreach: boolean;
};

export type ChEmptySectionEnum =
  | 'compliments'
  | 'supervibes'
  | 'verify yourself'
  | 'edit profile';

export type ChCommonEmptyProps = {
  title: string;
  header: JSX.Element;
  button: JSX.Element;
};

export type ChComplimentNudgeProps = {
  onPressUpgrade: () => void;
};

export type ChEditProfileNudgeProps = {
  onPressEditProfile: () => void;
  imageUrl: string;
  isFemale: boolean;
};

export type ChVerifyProfileNudgeProps = {
  onPressVerify: () => void;
  imageUrl: string;
  isFemale: boolean;
};

export type ChFallbackStateProps = {
  onPressSwipeMemes: () => void;
  onPressSeeWhoLikes: () => void;
  isFemale: boolean;
  hasOutreach: boolean;
};
