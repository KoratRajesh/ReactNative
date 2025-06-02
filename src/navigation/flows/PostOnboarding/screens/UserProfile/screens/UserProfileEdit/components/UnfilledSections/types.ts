import type { FastImageProps } from '@d11/react-native-fast-image';
import { ExtraProfileSection } from '../../types';

export interface Props {
  pressHandler: (label: string) => void;
}

export type ProfileSectionsDataMap = Record<
  ExtraProfileSection,
  {
    label: string;
    imageSource: FastImageProps['source'];
    field: string;
  }
>;
