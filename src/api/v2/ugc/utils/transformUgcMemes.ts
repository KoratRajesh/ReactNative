import {
  UgcMeme,
  UgcMemeRaw,
  UgcMemeVerseMemeRaw,
  UgcMemeVerseMeme,
  UgcCommonMeme,
  UgcCommonMemeRaw,
  UgcProfileMeme,
  UgcProfileMemeRaw,
} from '@types';

const transformUgcMemes = (data: UgcMemeRaw[]): UgcMeme[] => {
  return data.map((meme) => {
    return {
      ugcMemeId: meme.ugc_meme_id,
      postId: meme.post_id,
      url: meme.url,
      shareUrl: meme.share_url,
      type: meme.type,
      swipes: meme.swipes,
      state: meme.state,
      rejectedReasons: meme.rejected_reasons,
      hasAudio: meme.has_audio,
      thumbnailUrl: meme.thumbnail_url,
      shareThumbnailUrl: meme.share_thumbnail_url,
      isPinned: meme.is_pinned ?? false,
    };
  });
};
export default transformUgcMemes;

///////////////////////////////////////////////////////////////

export const transformUgcMemeCommon = (
  meme: UgcCommonMemeRaw
): UgcCommonMeme => {
  return {
    hasAudio: meme.has_audio,
    rejectedReasons: meme.rejected_reasons,
    thumbnailUrl: meme.thumbnail_url,
    shareThumbnailUrl: meme.share_thumbnail_url,
    mediaType: meme.media_type,
    publishSections: meme.publish_sections,
    shareUrl: meme.share_url,
    ugcMemeId: meme.ugc_meme_id,
    url: meme.url,
  };
};

export const transformUgcMemeVerseMeme = (
  meme: UgcMemeVerseMemeRaw
): UgcMemeVerseMeme => {
  const commonTransformedProperties = transformUgcMemeCommon(meme);
  return {
    ...commonTransformedProperties,
    memeversePublishState: meme.memeverse_publish_state,
    postId: meme.post_id,
    swipes: meme.swipes,
  };
};

export const transformUgcMemeProfileMeme = (
  meme: UgcProfileMemeRaw
): UgcProfileMeme => {
  const commonTransformedProperties = transformUgcMemeCommon(meme);
  return {
    ...commonTransformedProperties,
    profilePublishState: meme.profile_publish_state,
    pinnedAt: meme.pinned_at,
    isPinned: meme.is_pinned,
  };
};
