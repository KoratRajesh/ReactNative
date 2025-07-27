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

export const getPosition = (index: number, aspectRatio = 1, COL = 2) => {
  'worklet';
  const row = Math.floor(index / COL);
  const col = index % COL;
  const SIZE = width / COL - MARGIN;
  const cardHeight = SIZE / aspectRatio;
  return {
    x: col * SIZE,
    y: row * cardHeight,
  };
};

export const getNewIndex = (tx: number, ty: number, max: number, COL = 2) => {
  'worklet';
  const SIZE = width / COL - MARGIN;
  const x = Math.round(tx / SIZE) * SIZE;
  const y = Math.round(ty / SIZE) * SIZE;
  const row = Math.max(y, 0) / SIZE;
  const col = Math.max(x, 0) / SIZE;
  const newIndex = Math.min(row * COL + col, max);
  return newIndex;
};
