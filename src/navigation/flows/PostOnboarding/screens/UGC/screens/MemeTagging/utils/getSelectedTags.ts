import { uploadImageToCloudinary, uploadImageToS3 } from '@api';
import { NewUserMeme, SingleUploadTag } from '@api/v3/ugc/types';
import { MemeTaggingData } from '@hooks';
import { Blurhash } from 'react-native-blurhash';

const getBlurhash = async (image: string): Promise<string> => {
  const hash = await Blurhash.encode(image, 4, 3);
  return hash;
};

const getSelectedTags = async (
  memeTaaggingData: MemeTaggingData,
  setUploadProgress: (progress: number) => void,
  generateBlurhash: boolean,
  uploadToS3: boolean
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

        meme.miscTags.forEach((tag) =>
          tags.push({ id: tag.id, name: tag.name, type: tag.type })
        );
        meme.languages.forEach((tag) =>
          tags.push({ id: tag.id, name: tag.name, type: tag.type })
        );

        meme.categories.forEach((category) => {
          tags.push({
            id: category.id,
            name: category.name,
            type: category.type,
          });
          category.groups.forEach((seed) => {
            switch (seed.typeMeta) {
              case 'artist':
                artists.push({ external_id: seed.id });
                break;
              case 'movies':
                movies.push({ external_id: seed.id });
                break;
              case 'tv_shows':
                tvShows.push({ external_id: seed.id });
                break;
              default:
                tags.push({
                  id: seed.id,
                  name: seed.name,
                  type: seed.type,
                });
            }
          });
        });
        if (generateBlurhash) {
          blurhash = await getBlurhash(meme.local.path);
        }
        const data = uploadToS3
          ? await uploadImageToS3({
              filePath: meme.local.path,
              type: 'UGC_MEME',
              mime: meme.local.mime,
            })
          : await uploadImageToCloudinary({
              type: 'USER_MEME',
              filePath: meme.local.path,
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
          url: uploadToS3 ? data?.url : cloudinaryUrl,
          cloudinary_public_id: uploadToS3 ? null : data?.publicId,
          s3_upload_id: uploadToS3 ? data?.awsId : null,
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
