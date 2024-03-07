import type { Bookmark, BookmarkRaw } from '@types';

const bookmarkTransformer = (bookmark: BookmarkRaw): Bookmark => {
  return {
    bookmarkId: bookmark.bookmark_id ?? 0,
    contentBlurhash: bookmark.content_blurhash ?? '',
    contentUrl: bookmark.content_url ?? '',
    hasAudio: bookmark.has_audio ?? false,
    postId: bookmark.post_id ?? 0,
    shareThumbnailUrl: bookmark.share_thumbnail_url ?? '',
    shareUrl: bookmark.share_url ?? '',
    thumbnailUrl: bookmark.thumbnail_url ?? '',
    type: bookmark.type ?? 'image',
  };
};
export default bookmarkTransformer;
