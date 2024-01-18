export type Props = {
  navigateToMatchGuide: () => void;
  navigateToProfileEdit: () => void;
  navigateToSchmoozedYou: () => void;
  navigateToCompliments: () => void;
};

export type RandomMatchTip = {
  matchGuide: React.JSX.Element;
  profileEditTip: React.JSX.Element;
  schmoozedPeopleAlready: React.JSX.Element;
};
