import LabelValue from '../LabelValue';
import { Divider, Show, Stack } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

const SchoolField = () => {
  const { data: school = '' } = useUserDetailsPartialQuery({
    select: (userData) => userData.school ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = school.length > 0;

  return (
    <Show when={hasData}>
      <Stack gap={dimensions[7]} style={styles.wrapper}>
        <Divider />
        <LabelValue label="I go to school at" value={school} />
      </Stack>
    </Show>
  );
};

export default SchoolField;
