import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { View } from 'react-native';

const TextInputBottomSheet = () => {
  return (
    <View>
      <FastImage
        source={require('@images/ai-chat-assistant/coach-round-icon.webp')}
        style={{
          width: 60,
          height: 60,
          borderRadius: 30,
        }}
      />
      <StyledText>Ask dating coach</StyledText>
    </View>
  );
};

export default TextInputBottomSheet;
