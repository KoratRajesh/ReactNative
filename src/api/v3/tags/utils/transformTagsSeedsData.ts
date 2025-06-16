import { SeedsAPIRawResponseV2, SeedsAPIRawResponseV2Raw } from '../types';

const transformTagsSeedsData = (
  rawData: SeedsAPIRawResponseV2Raw
): SeedsAPIRawResponseV2 => {
  return {
    data: {
      memeVibeSeeds: rawData.data.meme_vibe_seeds.map((category) => ({
        categoryName: category.category_name,
        topics: category.topics.map((topic) => ({
          iconUrl: topic.icon_url,
          subtopics: topic.subtopics?.map((item) => ({
            tagName: item.tag_name,
            tagTitle: item.tag_title,
            tagId: item.tag_id,
            isFollowed: item.is_followed,
          })),
          tagName: topic.tag_name,
          tagTitle: topic.tag_title,
          tagId: topic.tag_id,
          isFollowed: topic.is_followed,
        })),
      })),
      filterSeeds: rawData.data.filter_seeds.map((topic) => ({
        iconUrl: topic.icon_url,
        subtopics: topic.subtopics?.map((item) => ({
          tagName: item.tag_name,
          tagTitle: item.tag_title,
          tagId: item.tag_id,
          isFollowed: item.is_followed,
        })),
        tagName: topic.tag_name,
        tagTitle: topic.tag_title,
        tagId: topic.tag_id,
        isFollowed: topic.is_followed,
      })),
      languageSeeds: rawData.data.language_seeds.map((topic) => ({
        iconUrl: topic.icon_url,
        subtopics: topic.subtopics?.map((item) => ({
          tagName: item.tag_name,
          tagTitle: item.tag_title,
          tagId: item.tag_id,
          isFollowed: item.is_followed,
        })),
        tagName: topic.tag_name,
        tagTitle: topic.tag_title,
        tagId: topic.tag_id,
        isFollowed: topic.is_followed,
      })),
    },
    success: rawData.success,
  };
};

export default transformTagsSeedsData;
