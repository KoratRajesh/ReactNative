export type Props = {
  onDismiss: () => void;
  locationData?: {
    message?: string;
    matchCity?: string;
    source?: string;
  };
};
