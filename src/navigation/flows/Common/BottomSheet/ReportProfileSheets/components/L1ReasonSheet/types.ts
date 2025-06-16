import { ReportFlowType, ReportReason } from '@types';

export type Props = {
  onPress: (reason: ReportReason) => void;
  flow: ReportFlowType;
};
