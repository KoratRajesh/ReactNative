export type Props = {
  type: 'UGC_FEATURED_CREATOR' | 'UGC_NORMAL_CREATOR';
  handleName: string;
  usersReached: string;
  showUsersReached: boolean;
  onPressHandle?: () => void;
};
