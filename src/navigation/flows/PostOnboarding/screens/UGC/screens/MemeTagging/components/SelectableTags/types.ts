import { CommonTags } from '@api/v3/ugc/types';

export type Props = {
  header: string;
  tags: CommonTags;
  type: 'languages' | 'miscTags';
};
