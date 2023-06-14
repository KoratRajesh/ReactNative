import type { ImageSourcePropType } from 'react-native';
import { ExtraProfileSection } from '../../types';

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

export type ProfileSectionsDataMap = Record<
  ExtraProfileSection,
  {
    label: string;
    imageSource: ImageSourcePropType;
  }
>;
