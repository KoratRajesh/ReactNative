export type ProductNugdeProps = {
  type:
    | 'POKE'
    | 'BOOST'
    | 'SHORTCUT'
    | 'UNDO'
    | 'PEOPLE_FINDER'
    | 'INTEREST'
    | 'RELIGIOUS_BELIEFS'
    | 'INSIGHT'
    | 'FIRST_PROFILE_REC';
  user2?: string;
  name?: string;
  photoUrl?: string;
  count?: number;
  descriptionOverride?: string;
  onTimerExpire?: () => void;
  userGender?: string;
  targetGender?: string;
};
