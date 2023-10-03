import { UnregisteredArtist } from '@types';

export type Props = {
  onSuccess?: () => void;
};

export type ArtistPreferenceRef = {
  onSubmit: () => void;
  getMusicItems: () => Map<string, UnregisteredArtist>;
};
