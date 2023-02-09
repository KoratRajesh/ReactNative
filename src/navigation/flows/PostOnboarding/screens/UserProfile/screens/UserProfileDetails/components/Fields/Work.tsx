import LabelValue from './LabelValue';
import { Divider, Show, Stack } from '@components';

import { useUserDetailsQuery } from '@hooks';

import { dimensions } from '@foundation';

const WorkField = () => {
  const { data: work = '' } = useUserDetailsQuery({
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
