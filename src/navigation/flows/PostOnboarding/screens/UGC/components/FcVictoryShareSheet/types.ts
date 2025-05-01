export interface Props {
  data?: {
    // Id: number;
    shareUrl: string;
  } | null;
  onDismiss: () => void;
  onSubmit?: () => void;
}
