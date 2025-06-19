export interface Props {
  url?: string;
  localImageUrl?: string;
  resizeMode?: 'cover' | 'contain';
  onRemove: () => void;
  type: 'BingeList' | 'MusicList';
}
