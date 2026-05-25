import { ReportFlowType, ReportReason } from '@types';

export type Props = {
  l1Reason?: ReportReason;
  flow: ReportFlowType;
  onPressBack: () => void;
  openOtherSheet: () => void;
  onPressReport: (reason: string, isReport: boolean) => void;
  onPressUnmatch?: () => void;
};
