import type { MatchProfile } from '@types';

export interface Props {
  matchMap: Map<MatchProfile['userId'], MatchProfile>;
}

export interface RespondToFewMatchesStateProps {
  matchMap: Map<MatchProfile['userId'], MatchProfile>;
}
