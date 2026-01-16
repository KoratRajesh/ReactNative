export interface Props {
  scrollToPauseAccount?: boolean;
  setSwipeEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  onPressMatchLocation: () => void;
  setMatchWithGenders: React.Dispatch<
    React.SetStateAction<('Male' | 'Female' | 'Non-Binary')[]>
  >;
  openPurchaseScreen: () => void;
}

export type PreferencePayload = {
  matchWithGenders?: ('Male' | 'Female' | 'Non-Binary')[];
  hasExpandedMatchesBracket?: boolean;
  matchWithMaxAge?: number;
  matchWithMinAge?: number;
  maxMatchDistance?: number;
  hasMatchesSlightlyAway?: boolean;
};

export type SettingsRef = {
  updateData: () => void;
  openIncognitoSheet: () => void;
};
