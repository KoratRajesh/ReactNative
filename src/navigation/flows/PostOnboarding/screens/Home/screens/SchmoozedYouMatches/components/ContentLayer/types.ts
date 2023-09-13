import { MatchProfile } from '@api/v3/matches/types';

export type Props = {
  openUgcSheet: () => void;
  matchList: MatchProfile[];
  isFetching: boolean;
  onReportPress?: () => void;
};
