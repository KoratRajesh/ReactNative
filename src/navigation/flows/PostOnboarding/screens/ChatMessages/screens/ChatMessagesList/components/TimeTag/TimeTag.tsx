import { View } from 'react-native';

import { Tag } from '@components';

import styles from './styles';

import type { Props } from './types';

const TimeTag = ({ timestamp }: Props) => {
  const dateLabel = new Date(timestamp).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <View style={styles.wrapper}>
      <Tag colorScheme="transparent" label={dateLabel} size="md" />
    </View>
  );
};

export default TimeTag;
