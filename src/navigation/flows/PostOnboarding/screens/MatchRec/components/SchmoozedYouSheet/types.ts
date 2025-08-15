export type Props = {
  navigateToSwipeMemes?: () => void;
  name: string;
  photoUrl: string;
  metaText: string;
  action?: string;
  userId: number;
  showClose: boolean;
  onClose?: () => void;
  forShortcut: boolean;
};
