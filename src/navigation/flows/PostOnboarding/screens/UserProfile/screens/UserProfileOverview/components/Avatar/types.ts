export interface Props {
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
