export type Props = {
  navigateToShortcutNextProfile?: () => void;
  navigateToSwipeMemes?: () => void;
  name: string;
  photoUrl: string;
  metaText?: string;
  action?: string;
  userId: number;
  showClose: boolean;
  onClose?: () => void;
  forShortcut: boolean;
  openEditProfile: () => void;
};
