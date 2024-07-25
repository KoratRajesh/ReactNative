export type FlowType = 'match' | 'chat';

export type L2Reason = {
  title: string;
  flow: FlowType[];
};

export type ReportReason = {
  title: string;
  description: string;
  icon_url: string;
  l2_reasons: L2Reason[];
};
