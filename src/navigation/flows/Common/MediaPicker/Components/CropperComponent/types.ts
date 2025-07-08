import React from 'react';
import ViewShot from 'react-native-view-shot';

export interface CroppedData {
  croppedUri: string;
  originalUri: string;
  translateX: number;
  translateY: number;
  scale: number;
}
export interface Props {
  image: {
    uri: string;
    width: number;
    height: number;
  };
  width?: number;
  height?: number;
  grid?: boolean;
  gridVerticalNum?: number;
  initialX?: number;
  initialY?: number;
  gridHorizontalNum?: number;
  gridColor?: string;
  onCropped?: (data: CroppedData) => void;
  maxScale?: number;
  initialScale?: number;
  scaleRef: React.MutableRefObject<number>;
  translationXRef: React.MutableRefObject<number>;
  translationYRef: React.MutableRefObject<number>;
  viewShotRef: React.MutableRefObject<ViewShot>;
}
