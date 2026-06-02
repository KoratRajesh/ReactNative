export interface Props {
  // blurhash: string;
  contentUrl: string;
  thumbnailUrl?: string;
  isMuted?: boolean;
  isVideo: boolean;
  shouldPlayVideo?: boolean;
  setTotalPlayBackTime: (time: number) => void;
  isFirst?: boolean;
}
