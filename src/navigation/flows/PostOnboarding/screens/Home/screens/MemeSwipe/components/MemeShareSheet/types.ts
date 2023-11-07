export interface Props {
  data?: {
    id: number;
    type: 'image' | 'video';
    shareUrl: string;
    screen: string;
  } | null;
  onDismiss: () => void;
  onSubmit?: () => void;
}
