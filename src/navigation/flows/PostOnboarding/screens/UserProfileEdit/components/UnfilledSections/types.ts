import { ImageSourcePropType } from 'react-native';

import { ExtraProfileSection } from '../../types';

export interface Props {
  sections: ExtraProfileSection[];
}

export interface TileProps {
  label: string;
  imageSource: ImageSourcePropType;
}

export type ProfileSectionsDataMap = Record<
  ExtraProfileSection,
  {
    label: string;
    imageSource: ImageSourcePropType;
  }
>;
