export interface Props {
  data?: {
    leaderboardId: number;
    shareImage: string;
  } | null;
  onDismiss: () => void;
  onSubmit?: () => void;
}
