import LabelValue from './LabelValue';
import { Show } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

const SchoolField = () => {
  const { data: school = '' } = useUserDetailsPartialQuery({
    select: (userData) => userData.school,
    notifyOnChangeProps: ['data'],
  });

  const hasData = school.length > 0;

  return (
    <Show when={hasData}>
      <LabelValue label="I go to school at" value={school} />
    </Show>
  );
};

export default SchoolField;
