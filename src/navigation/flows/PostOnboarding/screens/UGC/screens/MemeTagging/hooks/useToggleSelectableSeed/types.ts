import { CommonSeed, CommonTags } from '@api/v3/ugc/types';

export type Props = {
  tags: CommonTags;
  type: 'languages' | 'miscTags';
};

export type MapSetter = {
  maxReached: boolean;
  tagsMap: Map<number, CommonSeed>;
  tag: CommonSeed;
};
