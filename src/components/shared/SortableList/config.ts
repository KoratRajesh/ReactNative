import { Dimensions } from 'react-native';
import { Easing } from 'react-native-reanimated';

export interface Positions {
  [id: string]: number;
}

const { width } = Dimensions.get('window');
export const MARGIN = 8;

export const animationConfig = {
  easing: Easing.inOut(Easing.ease),
  duration: 350,
};

export const getPosition = (
  index: number,
  aspectRatio = 1,
  COL = 2,
  horizontalPadding = 0,
  gap = MARGIN,
  containerWidth?: number
) => {
  'worklet';
  const effectiveWidth = containerWidth ?? width;
  const availableWidth =
    effectiveWidth - horizontalPadding * 2 - gap * (COL - 1);
  const SIZE = availableWidth / COL;
  const cardHeight = SIZE / aspectRatio;
  const row = Math.floor(index / COL);
  const col = index % COL;
  return {
    x: horizontalPadding + col * (SIZE + gap),
    y: row * (cardHeight + gap),
  };
};

export const getNewIndex = (
  tx: number,
  ty: number,
  max: number,
  COL = 2,
  horizontalPadding = 0,
  gap = MARGIN,
  aspectRatio = 1,
  containerWidth?: number
) => {
  'worklet';
  const effectiveWidth = containerWidth ?? width;
  const availableWidth =
    effectiveWidth - horizontalPadding * 2 - gap * (COL - 1);
  const SIZE = availableWidth / COL;
  const cardHeight = SIZE / aspectRatio;

  const x = tx - horizontalPadding;
  const y = ty;

  const col = Math.round(x / (SIZE + gap));
  const row = Math.round(y / (cardHeight + gap));

  const newIndex = Math.min(row * COL + col, max - 1);
  return Math.max(newIndex, 0);
};
