import { CamelCasedPropertiesDeep } from 'type-fest';

export interface BaseUgcMemeRaw {
  ugc_meme_id: number;
  url: string;
  thumbnail_url: string;
  share_url: string;
  share_thumbnail_url: string;
  media_type: 'image' | 'video';
  has_audio: boolean;
  rejected_reasons: string[];
  publish_sections: number[];
  is_deletable: boolean;
  is_shareable: boolean;
  published_at: Date;
  content_blurhash: string;
  published_at_ts: number;
  is_tagged: boolean;
}

export interface MemeverseUgcMemeRaw extends BaseUgcMemeRaw {
  swipes?: string;
  memeverse_publish_state?:
    | 'NA'
    | 'DUPLICATE'
    | 'REJECTED'
    | 'IN_CONTENT_MODERATION'
    | 'LIVE';
}

export interface ProfileUgcMemeRaw extends BaseUgcMemeRaw {
  pinned_at?: Date;
  is_pinned?: boolean;
  profile_publish_state?:
    | 'NA'
    | 'ACCEPTED'
    | 'REJECTED'
    | 'IN_CONTENT_MODERATION';
}
export type NewUgcMemeRaw = ProfileUgcMemeRaw | MemeverseUgcMemeRaw;
export type BaseUgcMeme = CamelCasedPropertiesDeep<BaseUgcMemeRaw>;

export interface MemeverseUgcMeme
  extends CamelCasedPropertiesDeep<MemeverseUgcMemeRaw> {
  state: 'DUPLICATE' | 'REJECTED' | 'IN_CONTENT_MODERATION' | 'LIVE' | 'NA';
  parentSection: 'memeverse';
}
export interface ProfileUgcMeme
  extends CamelCasedPropertiesDeep<ProfileUgcMemeRaw> {
  state: 'ACCEPTED' | 'REJECTED' | 'IN_CONTENT_MODERATION' | 'NA';
  parentSection: 'profile';
}
export type NewUgcMeme = MemeverseUgcMeme | ProfileUgcMeme;
// // // // // // // // // // // // // // // // // // // // // // // // // // // // // //

export interface UgcMemeRaw {
  ugc_meme_id: number;
  post_id: number;
  url: string;
  thumbnail_url: string;
  share_url: string;
  share_thumbnail_url: string;
  type: 'image' | 'video';
  swipes: string;
  state: 'DUPLICATE' | 'REJECTED' | 'IN_CONTENT_MODERATION' | 'LIVE';
  has_audio: boolean;
  rejected_reasons: string[];
  is_pinned: boolean;
}

export interface UgcMeme {
  ugcMemeId: number;
  postId: number;
  url: string;
  shareUrl: string;
  type: 'image' | 'video';
  swipes: string;
  state: 'DUPLICATE' | 'REJECTED' | 'IN_CONTENT_MODERATION' | 'LIVE';
  rejectedReasons: string[];
  hasAudio: boolean;
  thumbnailUrl: string;
  shareThumbnailUrl: string;
  isPinned: boolean;
}
