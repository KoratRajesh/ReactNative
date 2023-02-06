import LabelValue from './LabelValue';
import { Show } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

const WorkField = () => {
  const { data: work = '' } = useUserDetailsPartialQuery({
    select: (userData) => userData.work,
    notifyOnChangeProps: ['data'],
  });

  const hasData = work.length > 0;

  return (
    <Show when={hasData}>
      <LabelValue label="I work at" value={work} />
    </Show>
  );
};

export default WorkField;
