export type Props = {
  onPressIncreaseChanceSend: () => void;
  onPressSchmoozeAnyway: () => void;
  onDismiss: () => void;
  uri: string;
  count: number;
  type: 'Supervibe' | 'Compliment';
};
