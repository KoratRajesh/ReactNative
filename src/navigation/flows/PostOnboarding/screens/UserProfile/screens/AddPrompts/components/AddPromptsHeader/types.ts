export type IconRect = { x: number; y: number; width: number; height: number };

export type Props = {
  onPressBack: () => void;
  onPressHeader: () => void;
  bioOnly?: boolean;
  onTipsIconLayout?: (rect: IconRect) => void;
  isOnboarding?: boolean;
};
