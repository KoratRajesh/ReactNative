import { Gender, UserInterest } from '@types';

export type Props = {
  index: number;
  interests: UserInterest[];
  gender?: Gender;
};
