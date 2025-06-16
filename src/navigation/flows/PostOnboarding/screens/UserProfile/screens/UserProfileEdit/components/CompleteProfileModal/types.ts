import { Gender } from '@types';

export type ProfileCompletionInfo = {
  title: string;
  info?: string;
  type: 'ADD' | 'VERIFY';
  name: string;
};

export type HeaderProps = {
  showButton: boolean;
  gender: Gender;
};
