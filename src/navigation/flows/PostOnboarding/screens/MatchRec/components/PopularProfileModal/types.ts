export type Props = {
  onPressSupervibe: () => void;
  onPressCompliment: () => void;
  onDismiss: () => void;
  uri: string;
  userId: number;
  metaText: {
    header: string;
    body: string;
  };
};
