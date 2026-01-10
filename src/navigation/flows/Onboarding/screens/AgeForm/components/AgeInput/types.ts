import { Dispatch, SetStateAction } from 'react';

export type AgeData = {
  day: string;
  month: string;
  year: string;
};
export type Props = {
  minAge?: number;
  maxAge?: number;
  ageData: AgeData;
  setAgeData: Dispatch<SetStateAction<AgeData>>;
  handleInvalidInput?: () => void;
  isInvalidDay?: boolean;
  isInvalidMonth?: boolean;
  isInvalidYear?: boolean;
};
