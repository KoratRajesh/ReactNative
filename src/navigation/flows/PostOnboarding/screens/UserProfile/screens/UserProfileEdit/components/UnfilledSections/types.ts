import type { FastImageProps } from 'react-native-fast-image';
import { ExtraProfileSection } from '../../types';

export interface Props {
  pressHandler: (label: string) => void;
}

export interface TileProps {
  label: string;
  imageSource: FastImageProps['source'];
  onPress: () => void;
}

export type SectionData = {
  id: number;
  imageSource: number;
  label: string;
}[];

export type ProfileSectionsDataMap = Record<
  ExtraProfileSection,
  {
    label: string;
    imageSource: FastImageProps['source'];
  }
>;
