export type Props = {
  onPressSendSupervibe: () => void;
  onPressSchmoozeAnyway: () => void;
  onDismiss: () => void;
  uri: string;
  count: number;
  type: 'Supervibe' | 'Compliment';
};
