import { UgcMeme, UgcMemeRaw } from '@types';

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
