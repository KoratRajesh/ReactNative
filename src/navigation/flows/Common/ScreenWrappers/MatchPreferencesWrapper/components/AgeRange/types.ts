export interface Props {
  value: [number, number];
  onChange: (minAge: number, maxAge: number) => void;
  onboarding: boolean;
  hasExpandedMatchesBracket?: boolean;
  togglePreference?: (hasExpandedMatchesBracket: boolean) => void;
  setSwipeEnabled?: React.Dispatch<React.SetStateAction<boolean>>;
}
