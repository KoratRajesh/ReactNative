export interface UgcMemeRaw {
  ugc_meme_id: number;
  post_id: number;
  url: string;
  share_url: string;
  type: 'image' | 'video';
  swipes: string;
  state: 'DUPLICATE' | 'REJECTED' | 'IN_CONTENT_MODERATION' | 'LIVE';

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
}
