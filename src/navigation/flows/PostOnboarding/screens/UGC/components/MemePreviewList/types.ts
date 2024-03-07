export type Props = {
  memes: MemeItem[];
  currentIndex: number;
  setCurrentIndex: (index: number) => void;

  handleLoadMore?: () => void;
  initialIndex: number;
};

export type MemeItem = {
  hasAudio: boolean;
  contentBlurhash: string;
  url: string;
  mediaType: 'video' | 'image';
};
