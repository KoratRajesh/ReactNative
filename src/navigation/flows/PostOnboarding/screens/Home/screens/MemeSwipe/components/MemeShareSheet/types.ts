export interface Props {
  data?: {
    id: number;
    type: 'image' | 'video';
    shareUrl: string;
    screen: string;
    flow: 'post' | 'ugc';
    shareThumbnailUrl: string;
  } | null;
  onDismiss: () => void;
  onSubmit?: () => void;
  onPreAddToMyProfile?: () => void;
  onPressInfo?: () => void;
}
