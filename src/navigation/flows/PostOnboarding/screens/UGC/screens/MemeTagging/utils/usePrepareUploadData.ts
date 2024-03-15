import { uploadImageToCloudinary } from '@api';
import { NewUserMeme, SingleUploadTag } from '@api/v3/ugc/types';
import { TagMemeItemData, useMemeTaggingData } from '@hooks';
import { Blurhash } from 'react-native-blurhash';

const getBlurhash = async (image: string): Promise<string> => {
  const hash = await Blurhash.encode(image, 4, 3);
  return hash;
};

const usePrepareUploadData = () => {
  const { data: memeTaggingData } = useMemeTaggingData({});

  /**
   * Retrieves the selected tags, movies, artists, TV shows, and publish sections from a TagMemeItemData object.
   * @param meme The TagMemeItemData object containing the selected tags and other data.
   * @returns An object containing the selected tags, external tags (movies, artists, TV shows), and publish sections.
   */
  const getSelectedTags = (meme: TagMemeItemData) => {
    const tags: SingleUploadTag[] = [];
    const movies: { external_id: number }[] = [];
    const artists: { external_id: number }[] = [];
    const tvShows: { external_id: number }[] = [];
    const publishSections: number[] = [];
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
    return {
      tags,
      publish_sections: publishSections,
      external_tags: {
        artists,
        movies,
        tv_shows: tvShows,
      },
    };
  };

  /**
   * Retrieves the data to upload for meme tagging.
   *
   * @param setUploadProgress - A function to set the upload progress.
   * @param generateBlurhash - A boolean indicating whether to generate blurhash for the memes.
   * @returns An object containing the user memes data.
   * @throws Error if there is an error during the data retrieval process.
   */
  const getDataToUpload = async (
    setUploadProgress: (progress: number) => void,
    generateBlurhash: boolean
  ) => {
    const ugcMemes = Array.from(memeTaggingData?.ugcMemes.values() ?? []);
    try {
      const user_memes: NewUserMeme[] = await Promise.all(
        ugcMemes.map(async (meme, index) => {
          let blurhash = '';
          const { tags, external_tags, publish_sections } =
            getSelectedTags(meme);
          if (generateBlurhash) {
            blurhash = await getBlurhash(meme.local.path);
          }
          const data = await uploadImageToCloudinary({
            type: 'USER_MEME',
            filePath: meme.local.path,
          });
          const cloudinaryUrl = data?.url || '';
          const mediaType = cloudinaryUrl.endsWith('.mp4') ? 'video' : 'image';

          setUploadProgress(((index + 1) / ugcMemes.length) * 100);
          const ugcMeme: NewUserMeme = {
            external_tags,
            publish_sections,
            tags,
            media_type: mediaType,
            url: cloudinaryUrl,
            cloudinary_public_id: data?.publicId,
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
  return {
    getDataToUpload,
    getSelectedTags,
  };
};
export default usePrepareUploadData;
