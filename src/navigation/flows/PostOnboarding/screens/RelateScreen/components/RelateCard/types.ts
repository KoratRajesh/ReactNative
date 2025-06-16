export type Props = {
  memeInfo: {
    uri: string;
    id: number;
    contentType: 'image' | 'video';
    bookmarkId: number;
    blurhash: string;
    shareUrl: string;
  };
  onSharePress: () => void;
};
