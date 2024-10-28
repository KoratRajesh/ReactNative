import { StyledText } from '@components';
import { View } from 'react-native';

const DateHeader = ({ title }: { title: string }) => {
  return (
    <View
      style={{
        paddingHorizontal: 16,
      }}
    >
      <StyledText variant="h4"> {title}</StyledText>
    </View>
  );
};

export default DateHeader;
