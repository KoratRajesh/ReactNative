import { CamelCasedPropertiesDeep } from 'type-fest';
import { MatchRaw } from '../types';
import transformSingleMatch from './transformSingleMatch';
type MatchProfile = CamelCasedPropertiesDeep<MatchRaw>;
export const transformSchmoozedYouData = (
  schmoozed_you_matches: { match_suggestion: MatchRaw; score: number }[]
) => {
  const transformedList: { matchSuggestion: MatchProfile; score: number }[] =
    [];
  schmoozed_you_matches.forEach((match) => {
    transformedList.push({
      matchSuggestion: transformSingleMatch(match.match_suggestion),
      score: match.score,
    });
  });

  return transformedList;
};
