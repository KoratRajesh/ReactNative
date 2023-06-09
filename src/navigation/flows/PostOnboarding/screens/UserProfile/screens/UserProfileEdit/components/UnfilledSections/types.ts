import type { ImageSourcePropType } from 'react-native';

export interface Props {
  pressHandler: (label: string) => void;
}

export interface TileProps {
  label: string;
  imageSource: ImageSourcePropType;
  onPress: () => void;
}

export type SectionData = {
  id: number;
  imageSource: number;
  label: string;
}[];
