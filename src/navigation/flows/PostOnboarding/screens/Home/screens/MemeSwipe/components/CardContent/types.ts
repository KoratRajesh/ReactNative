export interface Props {
  blurhash: string;
  contentUrl: string;
  isVideo: boolean;
  shouldPlayVideo?: boolean;
  onPressShare: () => void;
}
