import type { ImageSourcePropType } from 'react-native';

import type { ExtraProfileSection } from '../../types';

export interface Props {
  pressHandlers: Record<ExtraProfileSection, () => void>;
}

export interface TileProps {
  label: string;
  imageSource: ImageSourcePropType;
  onPress: () => void;
}

export type ProfileSectionsDataMap = Record<
  ExtraProfileSection,
  {
    label: string;
    imageSource: ImageSourcePropType;
  }
>;
