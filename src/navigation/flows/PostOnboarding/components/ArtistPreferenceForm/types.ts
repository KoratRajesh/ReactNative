import { UnregisteredArtist } from '@types';

export type Props = {
  onSuccess?: () => void;
  handleCountChange: (mapSize: number, items: Map<string, ArtistItem>) => void;
  flow: string;
  hideHeader?: boolean;
};

export type ArtistItem = UnregisteredArtist & {
  selectedFrom: 'search' | 'suggestion' | 'initial';
};

export type ArtistPreferenceRef = {
  onSubmit: () => void;
  getMusicItems: () => Map<string, ArtistItem>;
};
