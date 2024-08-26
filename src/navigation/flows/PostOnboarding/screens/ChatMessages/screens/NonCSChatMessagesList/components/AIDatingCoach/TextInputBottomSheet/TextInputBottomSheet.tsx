import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

const TextInputBottomSheet = ({ onSendMessage }) => {
  const onSend = (message: string) => {
    onSendMessage(message);
  };

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  return (
    <View
      style={{
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <FastImage
        source={require('@images/ai-chat-assistant/coach-round-icon.webp')}
        style={{
          width: 60,
          height: 60,
          borderRadius: 30,
        }}
      />
      <StyledText>Ask Genie</StyledText>
      <View style={[styles.shadowWrapper, styles.wrapper]}>
        <ChatInputBox
          autoFocus
          onBlur={blurHandler}
          onFocus={focusHandler}
          onSend={onSend}
        />
      </View>
    </View>
  );
};

export default TextInputBottomSheet;
