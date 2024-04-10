export type Props = {
  onPressViewProfile: () => void;
  onPressArchive: () => void;
  onPressUnmatch: () => void;
  onPressReport: () => void;
  onPressActivateReadReceipt: () => void;
  isArchived: boolean;
  readReceiptState: 'enabled' | 'disabled' | 'activated';
};
