import { Gender } from '@types';

export interface Props {
  name: string;
  gender: Gender;
  onPressTryNow: () => void;
}
