import { View } from 'react-native';
import { styles } from './styles';
import { StyledText } from '@components';

import type { Props } from './types';
import { formatNumber } from '../../utils';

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

const Calendar = ({ ageData, showOnCalendar }: Props) => {
  const { day, month, year } = ageData;
  const monthCondition = showOnCalendar && parseInt(month) <= 12;
  const monthName = monthCondition ? months[parseInt(month) - 1] : 'MM';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.chip, styles.leftChip]} />
        <View style={[styles.chip, styles.rightChip]} />
      </View>
      <View style={styles.contentWrapper}>
        <View style={styles.dateMonth}>
          <StyledText style={[styles.text, styles.date]} variant="h1">
            {showOnCalendar && day.length > 0 ? formatNumber(day) : 'DD'}
          </StyledText>
          <View style={styles.monthView}>
            <StyledText style={styles.text} variant="h2">
              {monthName}
            </StyledText>
          </View>
        </View>
        <View style={styles.divider} />
        <StyledText style={[styles.text, styles.year]} variant="h1">
          {showOnCalendar && year.length == 4 ? year : 'YYYY'}
        </StyledText>
      </View>
    </View>
  );
};

export default Calendar;
