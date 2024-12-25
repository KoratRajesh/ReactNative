import { MatchProfile } from '@api/v3/matches/types';

export type SchmoozedYouFlowStackParamList = {
  SchmoozedYouMatches: undefined;
  ReactToMatch: { item: MatchProfile; indexOfMatch: number };
};
