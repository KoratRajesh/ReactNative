export type Props = {
  onTapCompliment?: () => void;
  onTapForward: () => void;
  onTapBackward: () => void;
  showCompliment: boolean;
  currentIndex: number;
  totalItem: number;
  showSendMessage?: boolean;
  onTapSendReply?: () => void;
};
