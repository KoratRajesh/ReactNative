import { ReportReason, ReportReasonRaw } from '@types';

const transformReportReasons = (
  reportReasons: ReportReasonRaw[]
): ReportReason[] => {
  return reportReasons.map((reportReason) => {
    return {
      description: reportReason.description,
      flow: reportReason.flow,
      iconUrl: reportReason.icon_url,
      title: reportReason.title,
      subTitle: reportReason.sub_title ?? '',

      l2Reasons: reportReason.l2_reasons.map((l2Reason) => {
        return {
          title: l2Reason.title,
          flow: l2Reason.flow,
        };
      }),
    };
  });
};

export default transformReportReasons;
