import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  collapseProgress: Readonly<SharedValue<number>>;
  onPress?: () => void;
  avatarSize?: number;
  editIconSize?: number;
}

export interface NameAgeLabelProps {
  age?: number;
  name: string;
  onPress?: () => void;
  isVerified?: boolean;
}
