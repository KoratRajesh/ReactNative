export interface Props {
  onTapLike: () => void;
  size?: 'md' | 'sm';
  isActive: boolean;
}

export interface LikeThumbIconProps {
  isActive: boolean;
  size: number;
}
