import { View } from 'react-native';

import LabelValue from '../LabelValue';
import { Divider, Show } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const SchoolField = () => {
  const { data: school = '' } = useUserDetailsQuery({
    select: (userData) => userData.school ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = school.length > 0;

  return (
    <Show when={hasData}>
      <View style={styles.wrapper}>
        <Divider />
        <LabelValue label="I go to school at" value={school} />
      </View>
    </Show>
  );
};

export default SchoolField;
