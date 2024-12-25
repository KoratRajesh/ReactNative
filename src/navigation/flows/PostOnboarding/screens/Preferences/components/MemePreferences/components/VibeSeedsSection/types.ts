import { Dispatch, SetStateAction } from 'react';

export type Props = {
  setIsPreferenceChanged: Dispatch<SetStateAction<boolean>>;
  vibeSeed?: string;
};
