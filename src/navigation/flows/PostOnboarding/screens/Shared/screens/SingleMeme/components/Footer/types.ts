export type Props = {
  meme: {
    id: number;
    shareUrl: string;
    type: 'image' | 'video';
    bookmark: boolean;
    ugcMemeId?: number;
    isFromFeed?: boolean;
    bookmarkId?: number;
    screen: string;
    shareThumbnailUrl: string;
  };
};
