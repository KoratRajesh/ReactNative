import { View } from 'react-native';

import LabelValue from '../LabelValue';
import { Show, WavyDivider } from '@components';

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
        <WavyDivider />
        <LabelValue label="I work at" value={work} />
      </View>
    </Show>
  );
};

export default WorkField;
