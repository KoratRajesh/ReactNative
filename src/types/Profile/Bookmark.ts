export type Bookmark = {
  bookmarkId: number;
  postId: number;
  type: 'image' | 'video';
  contentUrl: string;
  shareUrl: string;
  thumbnailUrl?: string;
  contentBlurhash?: string;
};
