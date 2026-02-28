import { Gender } from '@types';

export type ProfileCompletionInfo = {
  fieldKey: ProfileCompletionInfoKey;
  title: string;
  info?: string;
  type: 'ADD' | 'VERIFY';
  name: string;
  showUpdated?: boolean;
};

export type ProfileCompletionInfoKey =
  | 'dating_goal'
  | 'upload_photos'
  | 'verify_photo'
  | 'work_college'
  | 'hometown'
  | 'languages'
  | 'bio'
  | 'about_you'
  | 'more_about_you'
  | 'bingelist'
  | 'playlist';
export type HeaderProps = {
  showButton: boolean;
  gender: Gender;
};
