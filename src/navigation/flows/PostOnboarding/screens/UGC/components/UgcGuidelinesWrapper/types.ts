export type Props = {
  forTncAccept?: boolean;
  showHeader?: boolean;
  onHeaderButtonPress: () => void;
  onProceed: () => void;
  screen: 'tnc' | 'moderation';
};
