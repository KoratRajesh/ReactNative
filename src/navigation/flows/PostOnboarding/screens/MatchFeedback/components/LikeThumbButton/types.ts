export interface Props {
  onTapLike: () => void;
  size?: 'md' | 'sm';
}

export interface LikeThumbIconProps {
  isActive: boolean;
  size: number;
}
