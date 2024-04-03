import { View } from 'react-native';

import { Tag } from '@components';

import styles from './styles';

import type { Props } from './types';
import { logMessage } from '@embrace-io/react-native';

const TimeTag = ({ timestamp }: Props) => {
  const formatDate = (timestamp: number) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    const weekday = weekdays[date.getDay()];
    const month = months[date.getMonth()];
    const day = date.getDate();

    return `${weekday}, ${month} ${day}`;
  };

  let dateLabel = '';

  try {
    dateLabel = formatDate(timestamp);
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
