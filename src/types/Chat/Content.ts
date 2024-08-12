import type { CamelCasedPropertiesDeep } from 'type-fest';

interface ImageRaw {
  is_deleted: boolean;
  type: 'image';
  url: string;
  cloudinary_public_id?: string;
  aws_public_id?: string;
  thumbnail_url: string;
  local_path?: string;
}

interface GifRaw {
  is_deleted: boolean;
  media_id: string;
  type: 'gif';
  url: string;
  thumbnail_url: string;
  local_path?: string;
}

interface VideoRaw {
  caption?: string;
  is_deleted: boolean;
  media_id: string;
  type: 'video';
  url: string;
  thumbnail_url: string;
  local_path?: string;
}

type MediaRaw = ImageRaw | GifRaw | VideoRaw;

type Image = CamelCasedPropertiesDeep<ImageRaw> & { previewUrl: string };
type Gif = CamelCasedPropertiesDeep<GifRaw>;
type Video = CamelCasedPropertiesDeep<VideoRaw> & { thumbnailUrl: string };

type Media<T extends 'gif' | 'image' | 'video' | 'all' = 'all'> =
  T extends 'all'
    ? Image | Gif | Video
    : T extends 'gif'
    ? Gif
    : T extends 'image'
    ? Image
    : Video;

export type { Media, MediaRaw };
