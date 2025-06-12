export interface Props {
  scrollToPauseAccount?: boolean;
  setSwipeEnabled: React.Dispatch<React.SetStateAction<boolean>>;
}

export type PreferencePayload = {
  matchWithGenders?: ('Male' | 'Female' | 'Non-Binary')[];
  hasExpandedMatchesBracket?: boolean;
  matchWithMaxAge?: number;
  matchWithMinAge?: number;
  maxMatchDistance?: number;
  hasMatchesSlightlyAway?: boolean;
};
