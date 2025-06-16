import { CamelCasedPropertiesDeep } from 'type-fest';

export type ReportFlowType = 'match' | 'chat' | 'message' | 'scm_you_match';

export type L2Reason = {
  title: string;
  flow: ReportFlowType[];
};

export type ReportReasonRaw = {
  title: string;
  flow: ReportFlowType[];
  sub_title?: string;
  description: string;
  icon_url: string;
  l2_reasons: L2Reason[];
};

export type ReportReason = CamelCasedPropertiesDeep<ReportReasonRaw>;
