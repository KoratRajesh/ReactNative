import { StyledText } from '@components';
import { View } from 'react-native';

const DateHeader = ({ time }: { time: number }) => {
  return (
    <View>
      <StyledText> {time}</StyledText>
    </View>
  );
};

export default DateHeader;
