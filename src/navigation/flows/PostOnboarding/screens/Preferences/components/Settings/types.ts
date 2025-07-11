export interface Props {
  scrollToPauseAccount?: boolean;
  setSwipeEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setMatchWithGenders: React.Dispatch<
    React.SetStateAction<('Male' | 'Female' | 'Non-Binary')[] | undefined>
  >;
}

export type PreferencePayload = {
  matchWithGenders?: ('Male' | 'Female' | 'Non-Binary')[];
  hasExpandedMatchesBracket?: boolean;
  matchWithMaxAge?: number;
  matchWithMinAge?: number;
  maxMatchDistance?: number;
  hasMatchesSlightlyAway?: boolean;
};
