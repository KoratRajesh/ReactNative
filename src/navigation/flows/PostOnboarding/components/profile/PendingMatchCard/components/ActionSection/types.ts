export interface Props {
  onSchmooze: () => void;
  onSnooze: () => void;
  onSuperVibe: () => void;
  onReportPress?: () => void;
  onClosePress?: () => void;
  variant: 'blue' | 'green';
  fromGuideModal?: boolean;
  matchType?: 'pending' | 'schmooze';
  show2xBlocker?: boolean;
  showClose?: boolean;
}
