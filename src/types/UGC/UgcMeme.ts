import { CamelCasedPropertiesDeep } from 'type-fest';

export interface UgcCommonMemeRaw {
  ugc_meme_id: number;
  url: string;
  thumbnail_url: string;
  share_url: string;
  share_thumbnail_url: string;
  media_type: 'image' | 'video';
  has_audio: boolean;
  rejected_reasons: string[];
  publish_sections: number[];
}
export type MemeVersePublishState =
  | 'NA'
  | 'DUPLICATE'
  | 'REJECTED'
  | 'IN_CONTENT_MODERATION'
  | 'LIVE';
export type ProfilePublishState =
  | 'NA'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'IN_CONTENT_MODERATION';
export type CommonPublishState = MemeVersePublishState | ProfilePublishState;

export interface UgcMemeVerseMemeRaw extends UgcCommonMemeRaw {
  post_id: number;
  swipes: string;
  memeverse_publish_state: MemeVersePublishState;
}

export interface UgcProfileMemeRaw extends UgcCommonMemeRaw {
  profile_publish_state:
    | 'NA'
    | 'ACCEPTED'
    | 'REJECTED'
    | 'IN_CONTENT_MODERATION';
  pinned_at: Date;
  is_pinned: boolean;
}

export type UgcCommonMeme = CamelCasedPropertiesDeep<UgcCommonMemeRaw>;

export type UgcMemeVerseMeme = CamelCasedPropertiesDeep<UgcMemeVerseMemeRaw>;

export type UgcProfileMeme = CamelCasedPropertiesDeep<UgcProfileMemeRaw>;

export type NewUgcMemeRaw = UgcMemeVerseMemeRaw | UgcProfileMemeRaw;
export type NewUgcMeme = (UgcMemeVerseMeme | UgcProfileMeme) & {
  commonPublishState: CommonPublishState;
};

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
