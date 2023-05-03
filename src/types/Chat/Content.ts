import type { CamelCasedPropertiesDeep } from 'type-fest';

interface ImageRaw {
  is_deleted: boolean;
  type: 'image';
  url: string;
}

interface GifRaw {
  is_deleted: boolean;
  media_id: string;
  type: 'gif';
  url: string;
}

type MediaRaw = ImageRaw | GifRaw;

type Image = CamelCasedPropertiesDeep<ImageRaw>;
type Gif = CamelCasedPropertiesDeep<GifRaw>;

type Media<T extends 'gif' | 'image' | 'both' = 'both'> = T extends 'both'
  ? Image | Gif
  : T extends 'gif'
  ? Gif
  : Image;

export type { Media, MediaRaw };
