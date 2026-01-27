export type Props = {
  onAddYourInterests: (source: 'My Profile' | 'Profile Preview') => void;
};

export type InterestsIconsProps = {
  iconName: InterestIconName;
  viewAngle: number;
  iconAngle?: number;
  iconSize?: number;
  position: IconPosition;
  height?: number;
};

type InterestIconName = 'art' | 'book' | 'food' | 'hiking' | 'music' | 'yoga';

interface IconPosition {
  left?: number;
  top?: number;
  right?: number;
  bottom?: number;
}
