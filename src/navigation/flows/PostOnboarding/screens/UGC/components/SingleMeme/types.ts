export type Props = {
  mediaType: 'image' | 'video';
  contentBlurhash: string;
  url: string;
  hasAudio?: boolean;
  itemWidth: number;
  itemGap?: number;
  shouldPlayVideo: boolean;
};
