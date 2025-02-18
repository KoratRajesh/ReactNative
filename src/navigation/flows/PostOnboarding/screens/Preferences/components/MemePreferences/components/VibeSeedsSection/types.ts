import { Dispatch, SetStateAction } from 'react';

export type Props = {
  setIsPreferenceChanged: Dispatch<SetStateAction<boolean>>;
  vibeSeed?: string;
};

export type TooltipProps = {
  // isLeftSide: boolean;
  onCrossPress: () => void;
};
