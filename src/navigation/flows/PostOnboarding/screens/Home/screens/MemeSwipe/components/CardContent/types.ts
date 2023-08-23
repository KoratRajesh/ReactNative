export interface Props {
  blurhash: string;
  contentUrl: string;
  isMuted?: boolean;
  isVideo: boolean;
  shouldPlayVideo?: boolean;
  onPressShare?: () => void;
}
