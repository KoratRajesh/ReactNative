export type Props = {
  onTapAddNow: () => void;
  field: 'hometown' | 'dating goals' | 'religious belief';
};

export type SchmoozedYouFilterFieldFlags = {
  isHometownUpdated: boolean;
  isDatingIntentionsUpdated: boolean;
  isReligiousBeliefUpdated: boolean;
  isHometownFetching: boolean;
  isDatingIntentionsFetching: boolean;
  isReligiousBeliefFetching: boolean;
};
