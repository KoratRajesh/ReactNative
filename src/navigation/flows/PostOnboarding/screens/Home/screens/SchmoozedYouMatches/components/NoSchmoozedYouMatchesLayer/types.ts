import { JSX } from 'react';

export type SyEmptySectionEnum =
  | 'upgrade'
  | 'edit profile'
  | 'verify yourself'
  | 'shortcut';

export type SyEmptyCard = 'boost' | 'ai-profile' | 'match-maker' | 'ai-search';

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

export type SYNoProfileYetProps = {
  isFemale: boolean;
};

export type SYFallbackStateProps = {
  isFemale: boolean;
  onPressSwipeMemes: () => void;
  isConditionsChecked: boolean;
  pokeProfilesAvailable: boolean;
};
