import { JSX } from 'react';
export type Props = {
  hasOutreach: boolean;
};

export type ChEmptySectionEnum =
  | 'shortcut'
  | 'ai_for_profile'
  | 'compliments'
  | 'supervibes'
  | 'verify yourself'
  | 'edit profile'
  | 'ai_companion';

export type ChCommonEmptyProps = {
  title: string;
  header: JSX.Element;
  button: JSX.Element;
};

export type ChComplimentNudgeProps = {
  onPressUpgrade: (from: 'button' | 'graphic') => void;
};

export type ChShortcutNudgeProps = {
  onPressShortcut: () => void;
};

export type ChAIForProfileNudgeProps = {
  onPressAIForProfile: () => void;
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

export type ChAICompanionNudgeProps = {
  onPressUpgrade: (from: 'button' | 'graphic') => void;
  isFemale: boolean;
};

export type ChFallbackStateProps = {
  onPressSwipeMemes: () => void;
  onPressSeeWhoLikes: () => void;
  isFemale: boolean;
  hasOutreach: boolean;
  isConditionsChecked: boolean;
};
