import { CommonTags } from '@api/v3/ugc/types';
import { TagMemeItemData } from '@hooks';

export type Props = {
  tags: CommonTags;
  type: 'languages' | 'miscTags';
  meme: TagMemeItemData;
};
