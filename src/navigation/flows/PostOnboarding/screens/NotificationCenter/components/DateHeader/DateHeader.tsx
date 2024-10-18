import { StyledText } from '@components';
import { View } from 'react-native';

const DateHeader = ({ time }: { time: number }) => {
  const date = new Date(time);
  let displayText: string;
  const isToday = (date: Date): boolean => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isYesterday = (date: Date): boolean => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return (
      date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear()
    );
  };
  const formatDate = (date: Date): string => {
    const months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    return `${
      months[date.getMonth()]
    } ${date.getDate()}, ${date.getFullYear()}`;
  };
  if (isToday(date)) {
    displayText = 'Today';
  } else if (isYesterday(date)) {
    displayText = 'Yesterday';
  } else {
    displayText = formatDate(date);
  }
  return (
    <View
      style={{
        paddingHorizontal: 16,
      }}
    >
      <StyledText variant="h4"> {displayText}</StyledText>
    </View>
  );
};

export default DateHeader;
