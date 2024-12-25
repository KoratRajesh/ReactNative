import { PreferenceTypes } from '../../types';

export interface Props {
  handlePreferencesChange: (preference: PreferenceTypes) => void;
  scrollToPauseAccount?: boolean;
}

export type PreferencePayload = {
  matchWithGenders?: ('Male' | 'Female' | 'Non-Binary')[];
  hasExpandedMatchesBracket?: boolean;
  matchWithMaxAge?: number;
  matchWithMinAge?: number;
  maxMatchDistance?: number;
  hasMatchesSlightlyAway?: boolean;
};
