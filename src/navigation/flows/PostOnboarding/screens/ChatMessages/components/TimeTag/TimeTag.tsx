import { View } from 'react-native';

import { Tag } from '@components';

import styles from './styles';

import type { Props } from './types';
import { logMessage } from '@embrace-io/react-native';

const TimeTag = ({ timestamp }: Props) => {
  // const dateLabel = new Date(timestamp).toLocaleDateString(undefined, {
  //   weekday: 'short',
  //   month: 'short',
  //   day: 'numeric',
  // });

  const date = new Date(timestamp);
  const options = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  };
  let dateLabel = '';
  try {
    dateLabel = new Intl.DateTimeFormat('default', options).format(date);
  } catch (e) {
    logMessage(e, 'error');
  }
  return (
    <View style={styles.wrapper}>
      <Tag colorScheme="transparent" label={dateLabel} size="md" />
    </View>
  );
};

export default TimeTag;
