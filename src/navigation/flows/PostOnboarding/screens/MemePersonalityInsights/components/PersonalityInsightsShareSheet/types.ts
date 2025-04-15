export interface Props {
  data?: {
    insightId: number;

    shareUrl: string;
  } | null;
  onDismiss: () => void;
  onSubmit?: () => void;
}
