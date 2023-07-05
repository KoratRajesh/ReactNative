export interface Props {
  contentUrl: string;
  isMuted: boolean;
  isVideo: boolean;
  shouldPlayVideo?: boolean;
  onPressShare: () => void;
}
