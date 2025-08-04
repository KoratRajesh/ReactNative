export type Props = {
  onPressSupervibe: () => void;
  onPressCompliment: () => void;
  onPressFreeCompliment: () => void;
  onDismiss: () => void;
  uri: string;
  name: string;
  userId: number;
  freeComplimentAvailable: boolean;
  metaText: {
    header: string;
    body: string;
  };
};
