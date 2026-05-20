import { ReportFlowType } from '@types';

export type ReportSheetRef = {
  openL1Sheet: () => void;
  dismissAll: () => void;
  setL1ReasonFromTitle: (title: string) => void;
};

export type Props = {
  flow: ReportFlowType;
  reportProfile: (data: ReportFnProps) => void;
  onPressUnmatch?: () => void;
};

export type ReportFnProps = {
  l1Reason: string;
  l2Reason?: string;
  otherReason?: string;
  isReport?: boolean;
};
