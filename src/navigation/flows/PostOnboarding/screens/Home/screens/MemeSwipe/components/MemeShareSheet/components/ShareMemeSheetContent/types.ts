export interface Props {
  data: {
    id: number;
    type: 'video' | 'image';
    shareUrl: string;
    screen: string;
  };
  onContactsOpen: () => void;
  onSubmit: () => void;
  onSearchOpen: () => void;
}
