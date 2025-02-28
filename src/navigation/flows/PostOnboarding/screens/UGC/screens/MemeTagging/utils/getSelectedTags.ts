import { Blurhash } from 'react-native-blurhash';

import { uploadImageToS3 } from '@api';
import { NewUserMeme, SingleUploadTag } from '@api/v3/ugc/types';
import { MemeTaggingData } from '@hooks';

const getBlurhash = async (image: string): Promise<string> => {
  const hash = await Blurhash.encode(image, 4, 3);
  return hash;
};

const getSelectedTags = async (
  memeTaaggingData: MemeTaggingData,
  setUploadProgress: (progress: number) => void,
  generateBlurhash: boolean
) => {
  const ugcMemes = Array.from(memeTaaggingData.ugcMemes.values());
  try {
    const user_memes: NewUserMeme[] = await Promise.all(
      ugcMemes.map(async (meme, index) => {
        const tags: SingleUploadTag[] = [];
        const movies: { external_id: number }[] = [];
        const artists: { external_id: number }[] = [];
        const tvShows: { external_id: number }[] = [];
        const publishSections: number[] = [];
        let blurhash = '';
        meme.publishSections.forEach((source) => publishSections.push(source));
        publishSections.push(1); //TODO: remove
        meme.miscTags.forEach((tag) =>
          tags.push({ id: tag.tagId, name: tag.tagName, type: tag.type })
        );
        meme.languages.forEach((tag) =>
          tags.push({ id: tag.tagId, name: tag.tagName, type: tag.type })
        );

        meme.categories.forEach((category) => {
          tags.push({
            id: category.tagId,
            name: category.tagName,
            type: category.type,
          });
          category.groups.forEach((topic) => {
            tags.push({
              id: topic.tagId,
              name: topic.tagName,
              type: topic.type,
            });
          });
        });
        if (generateBlurhash) {
          blurhash = await getBlurhash(meme.local.path);
        }
        const data = await uploadImageToS3({
          filePath: meme.local.path,
          type: 'UGC_MEME',
          mime: meme.local.mime,
        });
        const cloudinaryUrl = data?.url || '';
        const mediaType = cloudinaryUrl.endsWith('.mp4') ? 'video' : 'image';

        setUploadProgress(((index + 1) / ugcMemes.length) * 100);
        const ugcMeme: NewUserMeme = {
          external_tags: {
            artists,
            movies,
            tv_shows: tvShows,
          },
          publish_sections: publishSections,
          tags,
          media_type: mediaType,
          url: data?.url ?? '',
          s3_upload_id: data?.awsId,
          cloudinary_public_id: null,
        };

        if (blurhash.length > 0) {
          ugcMeme['content_blurhash'] = blurhash;
        }
        return ugcMeme;
      })
    );
    return { user_memes };
  } catch (error) {
    throw new Error(error);
  }
};
export default getSelectedTags;
