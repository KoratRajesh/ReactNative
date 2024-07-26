import { ReportFlowType } from '@types';

export type ReportSheetRef = {
  openL1Sheet: () => void;
  dismissAll: () => void;
};

export type Props = {
  flow: ReportFlowType;
  reportProfile: (reason: string) => void;
};
