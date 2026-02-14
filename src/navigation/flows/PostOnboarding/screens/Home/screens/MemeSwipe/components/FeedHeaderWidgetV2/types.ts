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
    | 'FIX_PROFILE';
  user2?: string;
  name?: string;
  photoUrl?: string;
  count?: number;
  descriptionOverride?: string;
};
