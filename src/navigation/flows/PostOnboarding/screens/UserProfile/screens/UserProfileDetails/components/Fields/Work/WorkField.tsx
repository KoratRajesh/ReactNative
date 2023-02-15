import { View } from 'react-native';
import { Divider, Show } from '@schmoozedating/oasis';

import LabelValue from '../LabelValue';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const WorkField = () => {
  const { data: work = '' } = useUserDetailsQuery({
    select: (userData) => userData.work ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = work.length > 0;

  return (
    <Show when={hasData}>
      <View style={styles.wrapper}>
        <Divider />
        <LabelValue label="I work at" value={work} />
      </View>
    </Show>
  );
};

export default WorkField;
