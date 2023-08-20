import { MatchRaw } from '@api/v3/matches/types';
import { CamelCasedPropertiesDeep } from 'type-fest';

type MatchData = CamelCasedPropertiesDeep<MatchRaw>;
export type Props = {
  openUgcSheet: () => void;
  matchList: MatchData[];
  isFetching: boolean;
  onReportPress?: () => void;
};
