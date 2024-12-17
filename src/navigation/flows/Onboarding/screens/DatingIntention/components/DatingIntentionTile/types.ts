export type Props = {
  goal: DatingGoals;
  onPress: () => void;
  isSelected?: boolean;
  isRadioSelection?: boolean;
};

export type DatingGoals = {
  icon: string;
  title: string;
  description: string;
};
