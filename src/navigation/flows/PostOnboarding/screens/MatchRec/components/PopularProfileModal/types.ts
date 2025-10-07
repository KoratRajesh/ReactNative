export type Props = {
  onPressSupervibe: () => void;
  onPressCompliment: () => void;
  onPressFreeCompliment: () => void;
  onDismiss: () => void;
  name: string;
  uri: string;
  gender: 'Male' | 'Female' | 'Non-Binary' | undefined;
  freeComplimentAvailable: boolean;
  isVerified: boolean;
};
