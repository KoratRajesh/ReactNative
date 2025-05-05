export interface Props {
  data?: {
    leaderboardId: number;
    shareImageBase64: string;
  } | null;
  onDismiss: () => void;
  onSubmit?: () => void;
}
