export interface Props {
  data: {
    id: number;
    type: 'video' | 'image';
    shareUrl: string;
    screen: string;
    flow: 'ugc' | 'post';
    shareThumbnailUrl: string;
  };
  onContactsOpen: () => void;
  onSubmit: () => void;
  onSearchOpen: () => void;
  onPreAddToMyProfile?: () => void;
  onPressInfo?: () => void;
}
