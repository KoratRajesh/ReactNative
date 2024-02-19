export interface Props {
  data?: {
    id: number;
    type: 'image' | 'video';
    shareUrl: string;
    screen: string;
    flow: 'post' | 'ugc';
  } | null;
  onDismiss: () => void;
  onSubmit?: () => void;
}
