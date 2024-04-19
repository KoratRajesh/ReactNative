export type Props = {
  onPressViewProfile: () => void;
  onPressArchive: () => void;
  onPressUnmatch: () => void;
  onPressReport: () => void;
  onPressActivateReadReceipt: () => void;

  readReceiptState: 'enabled' | 'disabled' | 'activated' | 'purchased';
  onPressWeMet: () => void;
  isArchived: boolean;
  showWeMet: boolean;
  showWeMetNewBadge: boolean;
};
