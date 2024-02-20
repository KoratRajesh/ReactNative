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
    header: commonTag.header,
    seeds: commonTag.seeds.map((seed) => ({
      id: seed.id,
      name: seed.name,
      type: seed.type,
      typeMeta: seed.type_meta,
      isSelected: seed.is_selected ?? false,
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
    header: category.header,
    subHeader: category.sub_header,
    seeds: category.seeds.map((seed) => ({
      groups: seed.groups.map((group) => ({
        id: group.id,
        name: group.name,
        type: group.type,
        typeMeta: group.type_meta,
        isSelected: group.is_selected ?? false,
        categoryId: seed.id,
        fromSearch: group.fromSearch ?? false,
        memeId: group.memeId ?? -1,
      })),
      id: seed.id,
      name: seed.name,
      type: seed.type,
      typeMeta: seed.type_meta,
      url: seed.url,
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
  const { categories, languages, misc_tags, sports, publish_sections } =
    rawTags;
  const transformedData: UgcTags = {
    categories: transformCategoryTags(categories),
    languages: transformCommonTags(languages),
    miscTags: transformCommonTags(misc_tags),
    sports: transformCommonTags(sports),
    publishSections: transformPublishSections(publish_sections),
  };
  return transformedData;
};

export default transformUgcTags;
