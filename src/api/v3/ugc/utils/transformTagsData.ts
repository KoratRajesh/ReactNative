import {
  Category,
  CategoryRaw,
  CommonTags,
  CommonTagsRaw,
  PublishSection,
  PublishSectionRaw,
  UgcTags,
  UgcTagsRaw,
} from '../types';

/**
 * Transforms the common tags from their raw format to a structured format.
 *
 * @param {CommonTagsRaw} commonTag - The common tags in their raw format.
 * @return {CommonTags} The common tags in a structured format.
 */
const transformCommonTags = (commonTag: CommonTagsRaw): CommonTags => {
  return {
    seeds: commonTag.seeds.map((seed) => ({
      iconUrl: seed.icon_url,
      tagName: seed.tag_name,
      tagTitle: seed.tag_title,
      tagId: seed.tag_id,
      type: seed.type,
    })),
    selectMin: commonTag.select_min,
    selectMax: commonTag.select_max,
    sectionType: commonTag.section_type,
  };
};

/**
 * Transforms a CategoryRaw object into a Category object.
 *
 * @param {CategoryRaw} category - The raw category object to be transformed.
 * @return {Category} The transformed category object.
 */
const transformCategoryTags = (category: CategoryRaw): Category => {
  return {
    seeds: category.seeds.map((seed) => ({
      topics: seed.topics.map((topic) => ({
        iconUrl: topic.icon_url,
        tagName: topic.tag_name,
        tagTitle: topic.tag_title,
        tagId: topic.tag_id,
        type: topic.type,
        subtopics: topic.subtopics?.map((subtopic) => ({
          tagName: subtopic.tag_name,
          tagTitle: subtopic.tag_title,
          tagId: subtopic.tag_id,
          type: subtopic.type,
        })),
      })),
      categoryName: seed.category_name,
    })),
    sectionType: category.section_type,
    selectMax: category.select_max,
    selectMin: category.select_min,
  };
};

const transformPublishSections = (
  publishSections: PublishSectionRaw
): PublishSection => {
  return {
    header: publishSections.header ?? '',
    sectionType: publishSections.section_type ?? '',
    headerIconUrl: publishSections.header_icon_url ?? '',
    seeds: publishSections.seeds.map((seed) => ({
      id: seed.id,
      name: seed.name ?? '',
      iconUrl: seed.icon_url ?? '',
      label: seed.label ?? '',
    })),
  };
};

/**
 * Transforms the raw UGC tags data into a structured format.
 *
 * @param {UgcTagsRaw} rawTags - The raw UGC tags data.
 * @return {UgcTags} The transformed UGC tags data.
 */
const transformUgcTags = (rawTags: UgcTagsRaw) => {
  const { meme_vibe_seeds, language_seeds, filter_seeds, publish_sections } =
    rawTags;
  const transformedData: UgcTags = {
    memeVibeSeeds: transformCategoryTags(meme_vibe_seeds),
    languageSeeds: transformCommonTags(language_seeds),
    filterSeeds: transformCommonTags(filter_seeds),
    publishSections: transformPublishSections(publish_sections),
  };
  return transformedData;
};

export default transformUgcTags;
