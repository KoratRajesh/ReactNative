import { Tag, Tag_Raw } from '@types';

const transformTagsData = (rawList: Tag_Raw[]) => {
  const transformedTagsData: Tag[] = rawList.map((item) => {
    return {
      header: item.header,
      sectionType: item.section_type,
      seeds: item.seeds.map((seed) => {
        return {
          id: seed.id,
          name: seed.name,
          isSelected: false,
        };
      }),
      selectMax: item.select_max,
      selectMin: item.select_min,
    };
  });
  return transformedTagsData;
};

export default transformTagsData;
