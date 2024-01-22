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
}
