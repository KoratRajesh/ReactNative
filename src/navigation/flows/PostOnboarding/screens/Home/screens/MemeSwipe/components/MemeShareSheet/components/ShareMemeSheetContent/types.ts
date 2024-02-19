export interface Props {
  data: {
    id: number;
    type: 'video' | 'image';
    shareUrl: string;
    screen: string;
    flow: 'ugc' | 'post';
  };
  onContactsOpen: () => void;
  onSubmit: () => void;
  onSearchOpen: () => void;
}
