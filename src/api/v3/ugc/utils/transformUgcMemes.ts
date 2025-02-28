import {
  BaseUgcMeme,
  BaseUgcMemeRaw,
  MemeverseUgcMeme,
  MemeverseUgcMemeRaw,
  ProfileUgcMeme,
  ProfileUgcMemeRaw,
} from '@types';

const transformBaseUgcMeme = (rawData: BaseUgcMemeRaw): BaseUgcMeme => {
  return {
    hasAudio: rawData.has_audio,
    isDeletable: rawData.is_deletable,
    isShareable: rawData.is_shareable,
    mediaType: rawData.media_type,
    publishedAt: rawData.published_at,
    publishSections: rawData.publish_sections,
    rejectedReasons: rawData.rejected_reasons,
    shareThumbnailUrl: rawData.share_thumbnail_url,
    shareUrl: rawData.share_url,
    thumbnailUrl: rawData.thumbnail_url,
    ugcMemeId: rawData.ugc_meme_id,
    url: rawData.url,
    contentBlurhash: rawData.content_blurhash ?? '',
    publishedAtTs: rawData.published_at_ts ?? 0,
    isTagged: rawData.is_tagged ?? false,
  };
};
export const transformProfileUgcMemes = (
  rawData: ProfileUgcMemeRaw[]
): ProfileUgcMeme[] => {
  const transformedData: ProfileUgcMeme[] = rawData.map((rawMeme) => {
    const commonProperties = transformBaseUgcMeme(rawMeme);
    return {
      ...commonProperties,
      pinnedAt: rawMeme.pinned_at,
      isPinned: rawMeme.is_pinned,
      profilePublishState: rawMeme.profile_publish_state,
      parentSection: 'profile',
      state: rawMeme.profile_publish_state ?? 'NA',
    };
  });
  return transformedData;
};

export const transformMemeverseUgcMemes = (
  rawData: MemeverseUgcMemeRaw[]
): MemeverseUgcMeme[] => {
  const transformedData: MemeverseUgcMeme[] = rawData.map((rawMeme) => {
    const commonProperties = transformBaseUgcMeme(rawMeme);
    return {
      ...commonProperties,
      memeversePublishState: rawMeme.memeverse_publish_state,
      swipes: rawMeme.swipes,
      parentSection: 'memeverse',
      state: rawMeme.memeverse_publish_state ?? 'NA',
    };
  });
  return transformedData;
};
