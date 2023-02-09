export interface ArtistChipProps {
  name: string;
  photoUrl: string;
  onRemove: () => void;
}

export interface AddArtistChipProps {
  onPress: () => void;
}
