import LabelValue from './LabelValue';
import { Divider, Show, Stack } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import { dimensions } from '@foundation';

const WorkField = () => {
  const { data: work = '' } = useUserDetailsPartialQuery({
    select: (userData) => userData.work ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = work.length > 0;

  return (
    <Show when={hasData}>
      <Stack gap={dimensions[7]}>
        <Divider />
        <LabelValue label="I work at" value={work} />
      </Stack>
    </Show>
  );
};

export default WorkField;
