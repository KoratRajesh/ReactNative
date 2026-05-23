import type { CamelCasedPropertiesDeep } from 'type-fest';

interface ImageRaw {
  is_deleted: boolean;
  type: 'image';
  url: string;
  cloudinary_public_id?: string;
  aws_public_id?: string;
  thumbnail_url: string;
  caption?: string;
  is_view_once?: boolean;
}

interface GifRaw {
  is_deleted: boolean;
  media_id: string;
  type: 'gif';
  url: string;
  thumbnail_url: string;
  caption?: string;
  is_view_once?: boolean;
}

interface VideoRaw {
  caption?: string;
  is_deleted: boolean;
  media_id: string;
  type: 'video';
  url: string;
  thumbnail_url: string;
  is_view_once?: boolean;
}
interface ImageB64Raw {
  caption?: string;
  url: string;
  type: 'image/b64';
  base64?: string;
  is_view_once?: boolean;
}

type MediaRaw = ImageRaw | GifRaw | VideoRaw | ImageB64Raw;

type Image = CamelCasedPropertiesDeep<ImageRaw> & { previewUrl: string };
type ImageB64 = CamelCasedPropertiesDeep<ImageB64Raw>;
type Gif = CamelCasedPropertiesDeep<GifRaw>;
type Video = CamelCasedPropertiesDeep<VideoRaw> & { thumbnailUrl: string };

type Media<T extends 'gif' | 'image' | 'image/b64' | 'video' | 'all' = 'all'> =
  T extends 'all'
    ? Image | Gif | Video | ImageB64
    : T extends 'gif'
    ? Gif
    : T extends 'image'
    ? Image
    : T extends 'image/b64'
    ? ImageB64
    : Video;

export type { Media, MediaRaw };
