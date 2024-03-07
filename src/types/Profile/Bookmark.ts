import { CamelCasedPropertiesDeep } from 'type-fest';

export type BookmarkRaw = {
  bookmark_id: number;
  post_id: number;
  type: 'video' | 'image';
  content_url: string;
  share_url: string;
  has_audio: boolean;
  content_blurhash: string;
  thumbnail_url: string;
  share_thumbnail_url: string;
};

export type Bookmark = CamelCasedPropertiesDeep<BookmarkRaw>;
